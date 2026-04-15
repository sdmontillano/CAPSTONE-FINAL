#!/bin/bash
# Sample Data Management Script for POS App
# This script provides easy commands to manage sample data

SITE_NAME="dev"

# Colors for output
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

function print_header() {
    echo -e "${GREEN}================================${NC}"
    echo -e "${GREEN}$1${NC}"
    echo -e "${GREEN}================================${NC}"
}

function print_error() {
    echo -e "${RED}Error: $1${NC}"
}

function print_warning() {
    echo -e "${YELLOW}Warning: $1${NC}"
}

function add_sample_data() {
    print_header "Adding Sample Data to POS App"
    bench --site "$SITE_NAME" execute pos.fixtures.sample_data.create_sample_data
    if [ $? -eq 0 ]; then
        echo -e "${GREEN}✓ Sample data added successfully!${NC}"
    else
        print_error "Failed to add sample data"
        exit 1
    fi
}

function clear_sample_data() {
    print_header "Clearing Sample Data from POS App"
    print_warning "This will delete ALL records from POS doctypes!"
    read -p "Are you sure you want to continue? (yes/no): " confirm
    
    if [ "$confirm" == "yes" ]; then
        bench --site "$SITE_NAME" execute pos.fixtures.sample_data.clear_sample_data
        if [ $? -eq 0 ]; then
            echo -e "${GREEN}✓ Sample data cleared successfully!${NC}"
        else
            print_error "Failed to clear sample data"
            exit 1
        fi
    else
        echo "Operation cancelled."
    fi
}

function validate_data() {
    print_header "Validating Sample Data"
    bench --site "$SITE_NAME" execute pos.fixtures.validate_data.validate_sample_data
}

function show_records() {
    print_header "Showing Sample Records"
    bench --site "$SITE_NAME" execute pos.fixtures.validate_data.show_sample_records
}

function import_json() {
    print_header "Importing JSON Fixtures"
    bench --site "$SITE_NAME" import-doc apps/pos/pos/fixtures/sample_data.json
    if [ $? -eq 0 ]; then
        echo -e "${GREEN}✓ JSON fixtures imported successfully!${NC}"
    else
        print_error "Failed to import JSON fixtures"
        exit 1
    fi
}

function show_help() {
    echo "POS App - Sample Data Management"
    echo ""
    echo "Usage: ./manage_sample_data.sh [command]"
    echo ""
    echo "Commands:"
    echo "  add       - Add sample data to the database"
    echo "  clear     - Clear all sample data (WARNING: destructive)"
    echo "  validate  - Validate that sample data exists"
    echo "  show      - Show sample records from each doctype"
    echo "  import    - Import data from JSON fixtures"
    echo "  reset     - Clear and re-add sample data"
    echo "  help      - Show this help message"
    echo ""
    echo "Examples:"
    echo "  ./manage_sample_data.sh add"
    echo "  ./manage_sample_data.sh validate"
    echo "  ./manage_sample_data.sh reset"
}

# Main script logic
case "$1" in
    add)
        add_sample_data
        ;;
    clear)
        clear_sample_data
        ;;
    validate)
        validate_data
        ;;
    show)
        show_records
        ;;
    import)
        import_json
        ;;
    reset)
        clear_sample_data
        echo ""
        add_sample_data
        echo ""
        validate_data
        ;;
    help|--help|-h)
        show_help
        ;;
    *)
        print_error "Unknown command: $1"
        echo ""
        show_help
        exit 1
        ;;
esac
