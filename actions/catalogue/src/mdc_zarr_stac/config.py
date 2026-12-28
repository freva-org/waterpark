"""DRS configs: where they come from, and the ``stac`` table of their datasets."""

from __future__ import annotations

import glob
import re
import tomllib
from dataclasses import dataclass, field
from fnmatch import fnmatch
from pathlib import Path
from typing import Any
from urllib.parse import urljoin
from urllib.request import urlopen

TEXTS = ("title", "description", "picture", "docs", "license", "doi", "citation")
KEYS = {*TEXTS, "keywords", "providers"}
ROLES = {"licensor", "producer", "processor", "host"}
RESERVED = "drs_settings"
MAX_PICTURE = 5_000_000


class ConfigError(Exception):
    """A DRS config cannot be used."""


def is_url(source: str) -> bool:
    """Return whether *source* is a web address."""
    return re.match(r"https?://", source) is not None


def read(source: str, limit: int = 20_000_000) -> bytes:
    """Return the content of a file or a web address."""
    try:
        if not is_url(source):
            return Path(source).read_bytes()
        with urlopen(source, timeout=60) as answer:  # noqa: S310 (http(s) only)
            data = answer.read(limit + 1)
    except OSError as error:
        raise ConfigError(f"{source}: {error}") from error
    if len(data) > limit:
        raise ConfigError(f"{source}: larger than {limit} bytes")
    return data


def expand(sources: list[str]) -> list[str]:
    """Return the files and web addresses behind paths, folders, globs and addresses."""
    found: list[str] = []
    for source in sources:
        if is_url(source):
            found.append(source)
            continue
        if Path(source).is_dir():
            paths = sorted(str(p) for p in Path(source).glob("*.toml"))
        else:
            paths = sorted(glob.glob(source, recursive=True))
        if not paths:
            raise ConfigError(f"no DRS config at {source}")
        found += paths
    return list(dict.fromkeys(found))


@dataclass
class Stac:
    """The ``stac`` table of a dataset: what the catalogue says about it, and the file it is from."""

    origin: str
    values: dict[str, Any] = field(default_factory=dict)

    def get(self, key: str) -> Any:
        """Return a value of the table, None if it is not there."""
        return self.values.get(key)

    def picture(self) -> tuple[str, bytes] | None:
        """Return file ending and content of the picture, if there is one."""
        name = self.get("picture")
        if not name:
            return None
        if is_url(name):
            place = name
        elif is_url(self.origin):
            place = urljoin(self.origin, name)
        else:
            place = str(Path(self.origin).parent / name)
        ending = Path(place.split("?")[0]).suffix.lower()
        if ending not in PICTURES:
            raise ConfigError(f"{name}: not one of {', '.join(PICTURES)}")
        return ending, read(place, MAX_PICTURE)


# What the STAC Browser shows as a picture. It ignores SVG.
PICTURES = {
    ".webp": "image/webp",
    ".png": "image/png",
    ".jpg": "image/jpeg",
    ".jpeg": "image/jpeg",
}


def _check(name: str, table: Any) -> list[str]:
    """Return the mistakes in a ``stac`` table."""
    where = f"[{name}.stac]"
    if not isinstance(table, dict):
        return [f"{where} must be a table"]
    errors = [f"{where} unknown field '{key}'" for key in sorted(set(table) - KEYS)]
    for key in TEXTS:
        if key in table and not (isinstance(table[key], str) and table[key].strip()):
            errors.append(f"{where} '{key}' must be a text")
    if not is_url(str(table.get("docs", "https://"))):
        errors.append(f"{where} 'docs' must be a web address")
    words = table.get("keywords", [])
    if not isinstance(words, list) or not all(isinstance(word, str) for word in words):
        errors.append(f"{where} 'keywords' must be a list of texts")
    providers = table.get("providers", [])
    if not isinstance(providers, list):
        return [*errors, f"{where} 'providers' must be a list"]
    for provider in providers:
        if not isinstance(provider, dict) or not provider.get("name"):
            errors.append(f"{where} every provider needs a 'name'")
            continue
        if unknown := set(provider) - {"name", "url", "roles", "description"}:
            errors.append(f"{where} unknown field '{sorted(unknown)[0]}' in a provider")
        if set(provider.get("roles", [])) - ROLES:
            errors.append(f"{where} roles of a provider: {', '.join(sorted(ROLES))}")
    return errors


@dataclass
class Dataset:
    """A dataset section of the configs."""

    stac: Stac
    storage_options: dict[str, Any] = field(default_factory=dict)
    glob_pattern: str = ""

    def has(self, store: str) -> bool:
        """Return whether the ``glob_pattern`` of the section fits the address of a store.

        The crawler does not apply it to stores directly below ``root_path``.
        """
        patterns = [part.strip() for part in self.glob_pattern.split("|") if part.strip()]
        return not patterns or any(fnmatch(store, f"*/{pattern}") for pattern in patterns)


def load(sources: list[str]) -> dict[str, Dataset]:
    """Return the dataset sections of the configs, in their order.

    Later files win, key by key, as in metadata-crawler. A picture is looked
    up next to the file that names it.
    """
    found: dict[str, Dataset] = {}
    errors: list[str] = []
    for source in expand(sources):
        try:
            data = tomllib.loads(read(source).decode("utf-8"))
        except (UnicodeDecodeError, tomllib.TOMLDecodeError) as error:
            raise ConfigError(f"{source}: {error}") from error
        for name, section in data.items():
            if name == RESERVED or not isinstance(section, dict):
                continue
            table = section.get("stac", {})
            if mistakes := _check(name, table):
                errors += [f"{source}: {mistake}" for mistake in mistakes]
                continue
            entry = found.setdefault(name, Dataset(Stac(source)))
            if "picture" in table:
                entry.stac.origin = source
            entry.stac.values |= table
            entry.glob_pattern = section.get("glob_pattern", entry.glob_pattern)
            entry.storage_options |= section.get("storage_options", {})
    if errors:
        raise ConfigError("\n".join(errors))
    return found
