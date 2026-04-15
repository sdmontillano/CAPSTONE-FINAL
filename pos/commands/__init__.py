"""
Custom commands for POS app
"""

import click
import frappe
from frappe.commands import pass_context


@click.command('add-sample-data')
@pass_context
def add_sample_data(context):
    """Add sample data for POS doctypes"""
    site = context.sites[0]
    frappe.init(site=site)
    frappe.connect()
    
    from pos.fixtures.sample_data import create_sample_data
    
    try:
        create_sample_data()
        click.echo(click.style("✓ Sample data created successfully!", fg="green"))
    except Exception as e:
        click.echo(click.style(f"✗ Error creating sample data: {str(e)}", fg="red"))
        raise
    finally:
        frappe.destroy()


@click.command('clear-sample-data')
@pass_context
def clear_sample_data(context):
    """Clear all sample data from POS doctypes"""
    site = context.sites[0]
    frappe.init(site=site)
    frappe.connect()
    
    from pos.fixtures.sample_data import clear_sample_data
    
    if click.confirm('This will delete all data from POS doctypes. Are you sure?'):
        try:
            clear_sample_data()
            click.echo(click.style("✓ Sample data cleared successfully!", fg="green"))
        except Exception as e:
            click.echo(click.style(f"✗ Error clearing sample data: {str(e)}", fg="red"))
            raise
    else:
        click.echo("Operation cancelled.")
    
    frappe.destroy()


commands = [
    add_sample_data,
    clear_sample_data,
]
