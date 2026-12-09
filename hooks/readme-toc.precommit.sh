#!/usr/bin/env bash

if git diff --cached --quiet -- README.md; then
  exit 0
fi

echo "Generating README TOC:"
pnpm readme-toc
