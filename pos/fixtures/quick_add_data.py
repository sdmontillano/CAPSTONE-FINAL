#!/usr/bin/env python3
"""
Quick script to add sample data to POS app
This can be run directly without bench commands for quick testing

Usage:
    python3 quick_add_data.py --site dev
    python3 quick_add_data.py --site dev --clear
"""

import sys
import os
import argparse

# Add the bench directory to path
sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__), '../../../../')))

try:
    import frappe
except ImportError:
    print("Error: Frappe not found. Please run this script from your bench directory.")
    print("Usage: bench --site <site-name> execute pos.fixtures.sample_data.create_sample_data")
    sys.exit(1)


def main():
    parser = argparse.ArgumentParser(description='Add or clear sample data for POS app')
    parser.add_argument('--site', required=True, help='Site name')
    parser.add_argument('--clear', action='store_true', help='Clear sample data instead of adding')
    args = parser.parse_args()
    
    # Initialize Frappe
    frappe.init(site=args.site)
    frappe.connect()
    
    try:
        if args.clear:
            from sample_data import clear_sample_data
            print(f"Clearing sample data for site: {args.site}")
            clear_sample_data()
            print("✓ Sample data cleared successfully!")
        else:
            from sample_data import create_sample_data
            print(f"Adding sample data for site: {args.site}")
            create_sample_data()
            print("✓ Sample data created successfully!")
    except Exception as e:
        print(f"✗ Error: {str(e)}")
        import traceback
        traceback.print_exc()
        sys.exit(1)
    finally:
        frappe.destroy()


if __name__ == "__main__":
    main()
