"""
Configuration Manager Module
Handles application configuration with validation and persistence.
"""

import json
from typing import Any, Dict, Optional
from pathlib import Path


# Default Configuration Schema
CONFIG_SCHEMA: Dict[str, Dict[str, Any]] = {
    'theme': {
        'type': 'choice',
        'choices': ['light', 'dark', 'auto'],
        'default': 'auto'
    },
    'max_items': {
        'type': 'int',
        'default': 50
    },
    'enable_notifications': {
        'type': 'bool',
        'default': True
    },
    'api_endpoint': {
        'type': 'string',
        'default': 'https://api.example.com'
    }
}


class ConfigManager:
    """
    A configuration manager that handles loading, saving, and validating
    application configuration values.
    
    Attributes:
        schema: Dictionary defining the configuration schema with types and defaults.
        config: Dictionary holding the current configuration values.
    """
    
    def __init__(self, schema: Optional[Dict[str, Dict[str, Any]]] = None) -> None:
        """
        Initialize the ConfigManager with a schema.
        
        Args:
            schema: Configuration schema defining types, defaults, and choices.
                   If None, uses the default CONFIG_SCHEMA.
        """
        self.schema = schema if schema is not None else CONFIG_SCHEMA
        self.config: Dict[str, Any] = {}
        self._initialize_defaults()
    
    def _initialize_defaults(self) -> None:
        """Initialize configuration with default values from schema."""
        for key, definition in self.schema.items():
            if 'default' in definition:
                self.config[key] = definition['default']
    
    def _validate_value(self, key: str, value: Any) -> None:
        """
        Validate a value against its schema definition.
        
        Args:
            key: The configuration key.
            value: The value to validate.
            
        Raises:
            KeyError: If key is not in schema.
            ValueError: If value doesn't match the expected type or constraints.
        """
        if key not in self.schema:
            raise KeyError(f"Unknown configuration key: '{key}'")
        
        definition = self.schema[key]
        value_type = definition.get('type')
        
        if value_type == 'bool':
            if not isinstance(value, bool):
                raise ValueError(
                    f"Invalid value for '{key}': expected bool, got {type(value).__name__}"
                )
        
        elif value_type == 'int':
            if not isinstance(value, int) or isinstance(value, bool):
                raise ValueError(
                    f"Invalid value for '{key}': expected int, got {type(value).__name__}"
                )
        
        elif value_type == 'string':
            if not isinstance(value, str):
                raise ValueError(
                    f"Invalid value for '{key}': expected string, got {type(value).__name__}"
                )
        
        elif value_type == 'choice':
            choices = definition.get('choices', [])
            if value not in choices:
                raise ValueError(
                    f"Invalid value for '{key}': '{value}' is not one of {choices}"
                )
    
    def load(self, filepath: str) -> None:
        """
        Load configuration from a JSON file.
        
        Args:
            filepath: Path to the JSON configuration file.
            
        Note:
            If the file doesn't exist, defaults are used (no error raised).
            Invalid values in the file are skipped with a warning.
        """
        path = Path(filepath)
        
        if not path.exists():
            # File not found - use defaults (bonus requirement)
            return
        
        try:
            with open(path, 'r', encoding='utf-8') as f:
                loaded_config = json.load(f)
        except json.JSONDecodeError as e:
            raise ValueError(f"Invalid JSON in config file: {e}")
        
        # Validate and load each value
        for key, value in loaded_config.items():
            if key in self.schema:
                try:
                    self._validate_value(key, value)
                    self.config[key] = value
                except ValueError:
                    # Skip invalid values, keep defaults
                    pass
    
    def save(self, filepath: str) -> None:
        """
        Save current configuration to a JSON file.
        
        Args:
            filepath: Path to save the JSON configuration file.
        """
        path = Path(filepath)
        path.parent.mkdir(parents=True, exist_ok=True)
        
        with open(path, 'w', encoding='utf-8') as f:
            json.dump(self.config, f, indent=2)
    
    def get(self, key: str, default: Any = None) -> Any:
        """
        Get a configuration value.
        
        Args:
            key: The configuration key to retrieve.
            default: Default value if key doesn't exist.
            
        Returns:
            The configuration value, or default if not found.
        """
        return self.config.get(key, default)
    
    def set(self, key: str, value: Any) -> None:
        """
        Set a configuration value with validation.
        
        Args:
            key: The configuration key to set.
            value: The value to set.
            
        Raises:
            KeyError: If key is not in schema.
            ValueError: If value is invalid for the key's type.
        """
        self._validate_value(key, value)
        self.config[key] = value
    
    def get_all(self) -> Dict[str, Any]:
        """
        Get all configuration values.
        
        Returns:
            A copy of all current configuration values.
        """
        return self.config.copy()
    
    def reset(self, key: str) -> None:
        """
        Reset a configuration key to its default value.
        
        Args:
            key: The configuration key to reset.
            
        Raises:
            KeyError: If key is not in schema.
        """
        if key not in self.schema:
            raise KeyError(f"Unknown configuration key: '{key}'")
        
        definition = self.schema[key]
        if 'default' in definition:
            self.config[key] = definition['default']
        elif key in self.config:
            del self.config[key]
