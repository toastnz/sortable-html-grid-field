<?php

namespace Toast\SortableHTMLGridField\Fields;

use SilverStripe\Forms\HiddenField;
use SilverStripe\ORM\DataObjectInterface;
use Toast\SortableHTMLGridField\Models\SortableHTMLGrid;

class SortableHTMLHiddenField extends HiddenField
{
    public function saveInto(DataObjectInterface $record)
    {
        $object = $this->getOrCreateRelationObject($record);

        if ($object) {
            $object->Data = $this->getValue();
            $object->write();
        }
    }

    protected function getOrCreateRelationObject(DataObjectInterface $record): ?SortableHTMLGrid
    {
        $relationName = $this->getRelationName();

        if (!$relationName || !$record->hasOne($relationName)) {
            return null;
        }

        // Get existing object or create new one
        $object = $record->{$relationName}();

        if (!$object->exists()) {
            $object = SortableHTMLGrid::create();
            $object->write();

            // Link the relationship
            $record->{$this->getName()} = $object->ID;
            $record->write();
        }

        return $object;
    }

    protected function getRelationName(): ?string
    {
        $fieldName = $this->getName();

        return str_ends_with($fieldName, 'ID')
            ? substr($fieldName, 0, -2)
            : null;
    }
}
