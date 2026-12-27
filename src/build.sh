#!/bin/sh
# Rebuilds ../index.html's script. Needs: npm install (once)
cd "$(dirname "$0")" && npx esbuild main.js --bundle --minify --format=iife --target=es2020 --loader:.jpg=dataurl --outfile=../assets/railroad.js
