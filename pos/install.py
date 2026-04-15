"""
Installation hooks for POS app
"""

import frappe


def after_install():
    """
    Called after app is installed
    """
    print("POS App installed successfully!")
    print("\nTo add sample data, run:")
    print("  bench --site <site-name> execute pos.fixtures.sample_data.add_sample_data")


def before_uninstall():
    """
    Called before app is uninstalled
    """
    print("Uninstalling POS App...")


def after_uninstall():
    """
    Called after app is uninstalled
    """
    print("POS App uninstalled successfully!")
