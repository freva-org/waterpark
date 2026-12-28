# Changelog

## 2612.1.0

- New option `announcements: { url }`: read the notices above the header from any
  address, for example from a branch on GitHub if the site is on GitHub Pages.
  Without it, nothing changes: they come from `/api/announcements`.
- Links in announcements that start with `/` also work if the site is in a
  subfolder.
- A hero with a `dark` and a `light` picture showed both at once.

## 2612.0.0

First release: the frontend of [waterpark.dkrz.de](https://waterpark.dkrz.de) as
an Astro integration.
