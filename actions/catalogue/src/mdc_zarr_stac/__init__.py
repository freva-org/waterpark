"""metadata-crawler plugin: ``mdc zarr-stac index`` writes a static STAC catalogue.

One dataset section of the DRS config becomes a collection, one Zarr store an
item, and one group in it an asset.
"""

from __future__ import annotations

import sys
from pathlib import Path
from typing import Annotated, Any

from metadata_crawler.api.cli import cli_function, cli_parameter
from metadata_crawler.api.index import BaseIndex

from .catalogue import write
from .config import load


def _warn(message: str) -> None:
    print(f"warning: {message}", file=sys.stderr)


class ZarrStacIndex(BaseIndex):
    """Write a static STAC catalogue of the Zarr stores."""

    @cli_function(help="Write a static STAC catalogue of the Zarr stores.")
    async def index(
        self,
        *,
        out: Annotated[
            str,
            cli_parameter("--out", type=str, help="Folder of the catalogue. It is replaced."),
        ] = "catalogue",
        title: Annotated[
            str,
            cli_parameter("--title", type=str, help="Title of the catalogue."),
        ] = "Data catalogue",
        description: Annotated[
            str,
            cli_parameter("--description", type=str, help="One or two sentences about it."),
        ] = "",
        drs_config: Annotated[
            list[str] | None,
            cli_parameter(
                "--drs-config",
                type=str,
                action="append",
                help="DRS config with the `stac` tables: file, folder, glob or web address. Can be repeated.",
            ),
        ] = None,
        warn: Any = _warn,
    ) -> dict[str, int]:
        """Write the latest version of every store."""
        latest, _ = self.index_names
        records = [record async for batch in self.get_metadata(latest) for record in batch]
        return write(records, load(drs_config or []), Path(out), title, description, warn)

    @cli_function(help="Not supported: crawl and index again.")
    async def delete(self) -> None:
        """Refuse: a static catalogue is always written as a whole."""
        raise SystemExit("a static catalogue is written as a whole: crawl and index again")
