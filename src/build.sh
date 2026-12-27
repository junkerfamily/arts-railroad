#!/bin/sh
# Rebuilds ../index.html's script. Needs: npm install (once)
cd "$(dirname "$0")" && npx esbuild main.js --bundle --minify --format=iife --target=es2020 --loader:.jpg=dataurl --outfile=../assets/railroad.js
# stamp the page so browsers fetch the new scripts after an update (run this after editing photos.js too)
cd .. && for f in photos.js assets/railroad.js; do v=$(shasum "$f" | cut -c1-8); perl -pi -e "s{src=\"\Q$f\E(\?v=\w+)?\"}{src=\"$f?v=$v\"}" index.html; done
