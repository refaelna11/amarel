# Full-Stack Developer Assessment

## Setup & Run Tests

### Python (Section A)
```bash
cd python
pip install -r requirements.txt
python -m pytest test_config_manager.py -v
```

### TypeScript (Section B)
```bash
cd typescript
npm install
npm test
```

### React (Section C)
```bash
cd react
npm install
npm test -- --run
npm run dev  # Dev server at http://localhost:5173
```

## Documentation

See [DECISIONS.md](DECISIONS.md) for design decisions.
