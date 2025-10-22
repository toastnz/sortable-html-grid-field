<?php

namespace Toast\SortableHTMLGridField\Fields;

use SilverStripe\View\Requirements;
use SilverStripe\Forms\CompositeField;
use SilverStripe\Forms\HTMLEditor\HTMLEditorField;
use Toast\SortableHTMLGridField\Fields\SortableHTMLHiddenField;

class SortableHTMLGridField extends CompositeField
{
    protected $fieldName;

    public function __construct($name, $title = null, $value = null)
    {
        $this->fieldName = $name;

        $hiddenField = SortableHTMLHiddenField::create($name, $title, $value)
            ->addExtraClass('sortable-html-grid-field-input');

        $htmlEditor = $this->getHTMLEditorField($name);

        parent::__construct($hiddenField, $htmlEditor);
    }

    public function setForm($form)
    {
        $result = parent::setForm($form);

        $this->getValueFromRelation($form);

        return $result;
    }

    public function getValueFromRelation($form) {
        if (!$form) return;

        $record = $form->getRecord();
        $relation = $this->getRelationName();
        $hiddenField = $this->fieldByName($this->fieldName);

        if (!$record) return;
        if (!$relation) return;
        if (!$record->hasOne($relation)) return;
        if (!$hiddenField) return;

        $data = $record->{$relation}()->Data;

        if (!$data) return;

        $hiddenField->setValue($data);
    }

    public function Field($properties = [])
    {
        // Add custom CSS/JS requirements
        Requirements::css('toastnz/sortable-html-grid-field: client/dist/styles/index.css');
        Requirements::javascript('toastnz/sortable-html-grid-field: client/dist/scripts/index.js');

        // Get the parent TextField output
        return parent::Field($properties);
    }

    public function getHTMLEditorField($name)
    {
        $htmlEditor = HTMLEditorField::create($name . '_Editor', 'Editor')
            ->addExtraClass('sortable-html-grid-field-editor');

        $this->extend('updateHTMLEditorField', $htmlEditor);

        // Return the configured HTMLEditorField
        return $htmlEditor;
    }

    protected function getRelationName(): ?string
    {
        $fieldName = $this->fieldName;

        return str_ends_with($fieldName, 'ID')
            ? substr($fieldName, 0, -2)
            : null;
    }
}
