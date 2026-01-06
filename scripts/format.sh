#!/bin/bash

cd ./backend || exit 1
yapf -ir .
cd ../frontend || exit 1
npx prettier --write . || exit 1
cd ../ || exit 1
