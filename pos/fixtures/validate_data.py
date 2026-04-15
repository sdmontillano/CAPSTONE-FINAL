#!/usr/bin/env python3
"""
Validation script to check if sample data was added correctly

Usage:
    bench --site dev execute pos.fixtures.validate_data.validate_sample_data
"""

import frappe
from frappe import _


def validate_sample_data():
    """Validate that sample data exists in the database"""
    print("\n" + "="*60)
    print("VALIDATING SAMPLE DATA FOR POS APP")
    print("="*60 + "\n")
    
    doctypes = [
        ("Supplier", 3),
        ("Products", 5),
        ("Customer", 3),
        ("Loyalty Card", 1),
        ("Payment", 1),
        ("Delivery", 1),
        ("In Store Order", 1),
        ("Online Pre Order", 1),
        ("Successful Sale", 1),
        ("Transaction History", 1),
    ]
    
    all_valid = True
    total_records = 0
    
    for doctype, min_expected in doctypes:
        try:
            count = frappe.db.count(doctype)
            total_records += count
            status = "✓" if count >= min_expected else "✗"
            color = "green" if count >= min_expected else "red"
            
            print(f"{status} {doctype:25} : {count:4} records (expected: >={min_expected})")
            
            if count < min_expected:
                all_valid = False
                
        except Exception as e:
            print(f"✗ {doctype:25} : ERROR - {str(e)}")
            all_valid = False
    
    print("\n" + "-"*60)
    print(f"Total Records: {total_records}")
    print("-"*60)
    
    if all_valid:
        print("\n✓ All validations passed! Sample data is properly loaded.")
        print("="*60 + "\n")
        return True
    else:
        print("\n✗ Some validations failed. Please run the sample data script:")
        print("  bench --site <site-name> add-sample-data")
        print("="*60 + "\n")
        return False


def show_sample_records():
    """Show sample records from each doctype"""
    print("\n" + "="*60)
    print("SAMPLE RECORDS FROM EACH DOCTYPE")
    print("="*60 + "\n")
    
    doctypes = [
        "Supplier",
        "Products",
        "Customer",
    ]
    
    for doctype in doctypes:
        try:
            records = frappe.get_all(doctype, limit=3, fields=["name"])
            print(f"\n{doctype}:")
            if records:
                for record in records:
                    doc = frappe.get_doc(doctype, record.name)
                    print(f"  - {record.name}")
                    # Print first few fields
                    for key, value in list(doc.as_dict().items())[:5]:
                        if key not in ['doctype', 'name', 'creation', 'modified', 'modified_by', 'owner']:
                            print(f"    {key}: {value}")
            else:
                print("  (No records found)")
        except Exception as e:
            print(f"  Error: {str(e)}")
    
    print("\n" + "="*60 + "\n")


if __name__ == "__main__":
    validate_sample_data()
    show_sample_records()
