.PHONY: help install train api ui test clean

help:
	@echo "VoltMind Makefile commands:"
	@echo "  make install  - Install Python dependencies"
	@echo "  make train    - Execute training pipelines across all modules"
	@echo "  make api      - Run Flask Backend API"
	@echo "  make ui       - Run React Vite Frontend"
	@echo "  make test     - Run pytest suite"
	@echo "  make clean    - Remove cached files"

install:
	pip install -r requirements.txt

train:
	python -m src.pipelines.train_demand
	python -m src.pipelines.train_soh
	python -m src.pipelines.train_anomaly
	python -m src.pipelines.run_comparison
	python -m src.pipelines.explain_models

api:
	python -m api.app

ui:
	cd frontend && npm run dev

test:
	pytest tests/ -v

clean:
	rm -rf __pycache__ src/**/__pycache__ api/**/__pycache__ tests/**/__pycache__
