<?php

namespace Toast\SortableHTMLGridField\Models;

use SilverStripe\ORM\DataObject;
use SilverStripe\Model\ArrayData;
use SilverStripe\Model\List\ArrayList;
use SilverStripe\ORM\FieldType\DBField;
use SilverStripe\ORM\FieldType\DBHTMLText;

class SortableHTMLGrid extends DataObject
{
    private static $table_name = 'SortableHTMLGrid';

    private static $db = [
        'Data' => 'HTMLText',
    ];

    public function getGridRows()
    {
        $rows = ArrayList::create();
        $data = $this->getParsedData();

        // Exit if no valid data
        if (!$data || !isset($data['items']) || !isset($data['columns'])) return $rows;

        $items = $data['items'];
        $columns = (int) $data['columns'];

        // Exit if no items or invalid column count
        if (empty($items)) return $rows;
        if ($columns <= 0) return $rows;

        // Split items into chunks based on column count
        $chunks = array_chunk($items, $columns);

        // Create rows
        foreach ($chunks as $chunk) {
            $rowItems = ArrayList::create();

            // Convert each item to HTML and add to row
            foreach ($chunk as $item) {
                // Convert item string to DBHTMLText for safe rendering
                $htmlContent = DBField::create_field(DBHTMLText::class, $item);

                // Wrap in ArrayData for template use
                $itemData = ArrayData::create(['Content' => $htmlContent]);

                // Add to row items
                $rowItems->push($itemData);
            }

            // If there are no items in this row, skip it
            if ($rowItems->count() === 0) continue;

            $rowData = ArrayData::create(['Items' => $rowItems]);

            // Add row with items and metadata
            $rows->push($rowData);
        }

        return $rows;
    }

    protected function getParsedData()
    {
        if (!$this->Data) return null;

        $decoded = json_decode($this->Data, true);

        return json_last_error() === JSON_ERROR_NONE ? $decoded : null;
    }
}
