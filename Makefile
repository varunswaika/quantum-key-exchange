.PHONY: dev build test test-web check lint

# Serves the demo page at http://localhost:8000.
dev:
	python3 -m http.server 8000 --bind 127.0.0.1 --directory web

# Rebuilds the library and the page's WebAssembly module.
build:
	cargo build --release --workspace
	cargo build --release -p qkx-wasm --target wasm32-unknown-unknown
	cp target/wasm32-unknown-unknown/release/qkx_wasm.wasm web/qkx.wasm

# The tests alone.
test:
	cargo test --workspace

# The demo page's JavaScript against the committed qkx.wasm (Node only, no packages).
test-web:
	node --test tests/web/*.test.mjs

check:
	cargo build --workspace
	cargo test --workspace
	node --test tests/web/*.test.mjs

lint:
	cargo fmt --all --check
	cargo clippy --workspace --all-targets -- -D warnings
	npx --yes @biomejs/biome@2.6.7 check
