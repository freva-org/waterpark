"""``waterpark-catalogue``: crawl and write the catalogue, in one command."""

from __future__ import annotations

import argparse
import asyncio
import os
import subprocess  # noqa: S404
import sys
import tempfile
from pathlib import Path

from . import ZarrStacIndex
from .catalogue import EmptyCatalogue
from .config import ConfigError, expand, is_url, load, read


def _summary(title: str, counts: dict[str, int], warnings: list[str]) -> None:
    """Write the summary of a GitHub Actions run, if this is one."""
    if not (path := os.environ.get("GITHUB_STEP_SUMMARY")):
        return
    lines = [f"### {title}", "", "| Dataset | Stores |", "|---|---|"]
    lines += [f"| {name} | {number} |" for name, number in counts.items()]
    if warnings:
        lines += ["", "**To improve**", "", *(f"- {warning}" for warning in warnings)]
    with open(path, "a", encoding="utf-8") as stream:
        stream.write("\n".join(lines) + "\n")


def main(argv: list[str] | None = None) -> int:
    """Run the command line."""
    parser = argparse.ArgumentParser(prog="waterpark-catalogue", description=__doc__)
    parser.add_argument("config", nargs="+", help="DRS configs: files, folders, globs or web addresses")
    parser.add_argument("--out", type=Path, default=Path("catalogue"), help="folder of the catalogue; it is replaced")
    parser.add_argument("--title", default="Data catalogue")
    parser.add_argument("--description", default="")
    args = parser.parse_args(argv)
    warnings: list[str] = []

    def warn(message: str) -> None:
        warnings.append(message)
        print(f"warning: {message}", file=sys.stderr)

    try:
        sources = expand(args.config)
        load(sources)  # mistakes in the stac tables show before the crawl
        with tempfile.TemporaryDirectory(prefix="waterpark-catalogue-") as temporary:
            files = []
            for number, source in enumerate(sources):
                if is_url(source):
                    copy = Path(temporary, f"{number}.toml")
                    copy.write_bytes(read(source))
                    source = str(copy)
                files += ["--config-file", source]
            crawl = Path(temporary, "crawl.yml")
            # A process of its own: the crawler starts workers and ends with sys.exit.
            subprocess.run(  # noqa: S603
                [sys.executable, "-m", "metadata_crawler", "add", str(crawl), *files, "--data-store-prefix", str(Path(temporary, "crawl")), "--fail-under", "1"],
                check=True,
            )
            index = ZarrStacIndex(crawl)
            counts = asyncio.run(index.index(out=str(args.out), title=args.title, description=args.description, drs_config=sources, warn=warn))
    except subprocess.CalledProcessError as error:
        print(f"error: the crawl failed (exit code {error.returncode}); {args.out} is as it was", file=sys.stderr)
        return 1
    except (ConfigError, EmptyCatalogue) as error:
        print(f"error: {error}", file=sys.stderr)
        return 1
    print(f"{sum(counts.values())} stores in {len(counts)} collections: {args.out}/catalog.json")
    _summary(args.title, counts, warnings)
    return 0


if __name__ == "__main__":
    sys.exit(main())
