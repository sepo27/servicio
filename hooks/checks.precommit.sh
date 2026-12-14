#!/usr/bin/env bash

### Functions ###

println() {
  printf "$1\n" "${@:2}"
}

msg() {
  printf "[checks] $1: $2" "${@:3}"
}

infom() {
  msg "info" "${@:1}"
}

info() {
  infom "$1\n" "${@:2}"
}

gitDiff() {
  git diff-index --name-only HEAD --diff-filter ACMRTUXB
}

grepFiles() {
  res=`gitDiff | grep -E "$1"`
  echo "$res"
}

grepSrcFiles() {
  grepFiles "^src/.*\.($1)$" | grep -vE '(^|/)[^/]*\.bak/'
}

### Main ###

# Lint

if [[ `grepSrcFiles "tsx?"` ]]; then
  infom "Linting src ... "
  pnpm run --silent lint:base --quiet `grepSrcFiles "ts"` || exit 1
  println "🮱"
fi

# Type check

if [[ `grepSrcFiles "tsx?"` ]]; then
  infom "Type checking src ... "
  pnpm run --silent typecheck || exit 1
  println "🮱"
fi

# Tests

if [[ `grepSrcFiles "ts"` ]]; then
  infom "Running tests ... "

  # Run main tests and route-spec in parallel (to save some time)
  # (As route spec tests require route schema compilation with ttsc)

  pnpm test:base -o & mainTestsPid=$!
  pnpm test:route-spec & routeSpecPid=$!

  wait "$mainTestsPid"
  mainTestsStatus=$?
  wait "$routeSpecPid"
  routeSpecStatus=$?

  if [[ $mainTestsStatus -ne 0 || $routeSpecStatus -ne 0 ]]; then
    exit 1
  fi

  println "🮱"
fi
