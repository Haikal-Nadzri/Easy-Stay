#!/usr/bin/env python
"""Django's command-line utility for administrative tasks."""
import os
import sys
from dotenv import load_dotenv

def main():
    """Run administrative tasks."""
    
    load_dotenv()
    
    os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'config.settings')
    
    # Handle runserver command with port from .env
    if len(sys.argv) > 1 and sys.argv[1] == 'runserver':
        # Check if a port was already specified
        if len(sys.argv) > 2 and not sys.argv[2].startswith('-'):
            # Port already specified, use that
            pass
        else:
            # Get port and host from .env
            port = os.getenv('PORT')
            host = os.getenv('HOST')
            
            # Insert after runserver
            sys.argv.insert(2, f'{host}:{port}')
            print(f"\n🚀 Starting server on http://{host}:{port}/\n")
    
    try:
        from django.core.management import execute_from_command_line
    except ImportError as exc:
        raise ImportError(
            "Couldn't import Django. Are you sure it's installed and "
            "available on your PYTHONPATH environment variable? Did you "
            "forget to activate a virtual environment?"
        ) from exc
    execute_from_command_line(sys.argv)

if __name__ == '__main__':
    main()