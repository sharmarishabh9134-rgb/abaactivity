#!/bin/sh
set -eu
cd "$(dirname "$0")"
clang --target=wasm32 -O2 -nostdlib -fno-builtin -DWASM \
  -Wl,--no-entry -Wl,--export-memory -Wl,--strip-all \
  -Wl,--export=graph_ptr -Wl,--export=need_ptr -Wl,--export=route_ptr \
  -Wl,--export=get_route_length -Wl,--export=get_total -Wl,--export=calculate \
  backend.c -o route.wasm
