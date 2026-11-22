"""Logging configuration and factory for VoltMind."""
import os
import logging
import logging.config
import yaml

DEFAULT_LOG_CONFIG = os.path.join(os.path.dirname(__file__), "..", "..", "config", "logging.yaml")

def setup_logging(config_path: str | None = None) -> None:
    """Configures project loggers using logging.yaml."""
    path = config_path or os.path.abspath(DEFAULT_LOG_CONFIG)
    if os.path.exists(path):
        with open(path, "r", encoding="utf-8") as f:
            cfg = yaml.safe_load(f)
            logging.config.dictConfig(cfg)
    else:
        logging.basicConfig(
            level=logging.INFO,
            format="%(asctime)s [%(levelname)s] %(name)s: %(message)s"
        )

def get_logger(name: str) -> logging.Logger:
    """Returns a configured logger instance."""
    setup_logging()
    return logging.getLogger(name)
