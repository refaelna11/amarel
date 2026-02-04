"""
Unit tests for ConfigManager
"""

import pytest
import json
import tempfile
import os
from pathlib import Path

from config_manager import ConfigManager, CONFIG_SCHEMA


class TestConfigManager:
    """Test suite for ConfigManager class."""
    
    def setup_method(self):
        """Set up test fixtures."""
        self.config = ConfigManager(CONFIG_SCHEMA)
        self.temp_dir = tempfile.mkdtemp()
        self.temp_file = os.path.join(self.temp_dir, 'test_config.json')
    
    def teardown_method(self):
        """Clean up test files."""
        if os.path.exists(self.temp_file):
            os.remove(self.temp_file)
        if os.path.exists(self.temp_dir):
            os.rmdir(self.temp_dir)
    
    # ===== Test Load and Save =====
    
    def test_load_and_save_config(self):
        """Test that config can be saved and loaded correctly."""
        # Set some values
        self.config.set('theme', 'dark')
        self.config.set('max_items', 100)
        
        # Save to file
        self.config.save(self.temp_file)
        
        # Create new config and load
        new_config = ConfigManager(CONFIG_SCHEMA)
        new_config.load(self.temp_file)
        
        # Verify values
        assert new_config.get('theme') == 'dark'
        assert new_config.get('max_items') == 100
    
    def test_load_nonexistent_file_uses_defaults(self):
        """Test that loading a non-existent file uses default values."""
        self.config.load('nonexistent_file.json')
        
        # Should have defaults
        assert self.config.get('theme') == 'auto'
        assert self.config.get('max_items') == 50
        assert self.config.get('enable_notifications') is True
    
    def test_save_creates_file(self):
        """Test that save creates the config file."""
        assert not os.path.exists(self.temp_file)
        self.config.save(self.temp_file)
        assert os.path.exists(self.temp_file)
    
    # ===== Test Validation =====
    
    def test_set_valid_choice_value(self):
        """Test setting a valid choice value."""
        self.config.set('theme', 'light')
        assert self.config.get('theme') == 'light'
        
        self.config.set('theme', 'dark')
        assert self.config.get('theme') == 'dark'
    
    def test_set_invalid_choice_raises_error(self):
        """Test that setting an invalid choice raises ValueError."""
        with pytest.raises(ValueError) as exc_info:
            self.config.set('theme', 'purple')
        
        assert 'purple' in str(exc_info.value)
        assert 'not one of' in str(exc_info.value)
    
    def test_set_valid_bool_value(self):
        """Test setting a valid boolean value."""
        self.config.set('enable_notifications', False)
        assert self.config.get('enable_notifications') is False
        
        self.config.set('enable_notifications', True)
        assert self.config.get('enable_notifications') is True
    
    def test_set_invalid_bool_raises_error(self):
        """Test that setting a non-boolean for bool type raises ValueError."""
        with pytest.raises(ValueError) as exc_info:
            self.config.set('enable_notifications', 'yes')
        
        assert 'expected bool' in str(exc_info.value)
    
    def test_set_valid_int_value(self):
        """Test setting a valid integer value."""
        self.config.set('max_items', 200)
        assert self.config.get('max_items') == 200
    
    def test_set_invalid_int_raises_error(self):
        """Test that setting a non-integer for int type raises ValueError."""
        with pytest.raises(ValueError) as exc_info:
            self.config.set('max_items', '50')
        
        assert 'expected int' in str(exc_info.value)
    
    def test_set_valid_string_value(self):
        """Test setting a valid string value."""
        self.config.set('api_endpoint', 'https://new-api.example.com')
        assert self.config.get('api_endpoint') == 'https://new-api.example.com'
    
    def test_set_invalid_string_raises_error(self):
        """Test that setting a non-string for string type raises ValueError."""
        with pytest.raises(ValueError) as exc_info:
            self.config.set('api_endpoint', 12345)
        
        assert 'expected string' in str(exc_info.value)
    
    # ===== Test Get with Default =====
    
    def test_get_existing_key(self):
        """Test getting an existing configuration key."""
        assert self.config.get('theme') == 'auto'
    
    def test_get_with_custom_default(self):
        """Test getting a non-existent key with custom default."""
        result = self.config.get('nonexistent_key', 'my_default')
        assert result == 'my_default'
    
    def test_get_with_none_default(self):
        """Test getting a non-existent key returns None by default."""
        result = self.config.get('nonexistent_key')
        assert result is None
    
    # ===== Test get_all =====
    
    def test_get_all_returns_all_config(self):
        """Test that get_all returns all configuration values."""
        all_config = self.config.get_all()
        
        assert 'theme' in all_config
        assert 'max_items' in all_config
        assert 'enable_notifications' in all_config
        assert 'api_endpoint' in all_config
    
    def test_get_all_returns_copy(self):
        """Test that get_all returns a copy, not the original dict."""
        all_config = self.config.get_all()
        all_config['theme'] = 'modified'
        
        # Original should be unchanged
        assert self.config.get('theme') == 'auto'
    
    # ===== Test Reset (Bonus) =====
    
    def test_reset_returns_to_default(self):
        """Test that reset returns a key to its default value."""
        self.config.set('theme', 'dark')
        assert self.config.get('theme') == 'dark'
        
        self.config.reset('theme')
        assert self.config.get('theme') == 'auto'
    
    def test_reset_unknown_key_raises_error(self):
        """Test that resetting an unknown key raises KeyError."""
        with pytest.raises(KeyError):
            self.config.reset('unknown_key')
    
    # ===== Test Unknown Key =====
    
    def test_set_unknown_key_raises_error(self):
        """Test that setting an unknown key raises KeyError."""
        with pytest.raises(KeyError) as exc_info:
            self.config.set('unknown_key', 'value')
        
        assert 'Unknown configuration key' in str(exc_info.value)


if __name__ == '__main__':
    pytest.main([__file__, '-v'])
