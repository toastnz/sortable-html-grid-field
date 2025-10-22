<div class="sortable-html-grid-field">
    <div class="sortable-html-grid-field__editor">
        <% loop $FieldList %>
            {$FieldHolder}
        <% end_loop %>
    </div>

    <div class="sortable-html-grid-field__controls">
        <button type="button" class="sortable-html-grid-field__action sortable-html-grid-field__action--add-item">
            <span data-icon="f">&nbsp;</span>
            <span>Add new item</span>
        </button>

        <button type="button" class="sortable-html-grid-field__action sortable-html-grid-field__action--update-item">
            <span data-icon="O">&nbsp;</span>
            <span>Done editing</span>
        </button>

        <div class="sortable-html-grid-field__extras">
            <button type="button" class="sortable-html-grid-field__action sortable-html-grid-field__action--add-column">
                <svg width="24" height="24" viewBox="0 0 24 24" focusable="false"><path fill-rule="nonzero" d="M20 4c.6 0 1 .4 1 1v2a1 1 0 0 1-2 0V6h-8v12h8v-1a1 1 0 0 1 2 0v2c0 .5-.4 1-.9 1H5a2 2 0 0 1-2-2V6c0-1.1.9-2 2-2h15ZM9 13H5v5h4v-5Zm7-5c.5 0 1 .4 1 .9V11h2a1 1 0 0 1 .1 2H17v2a1 1 0 0 1-2 .1V13h-2a1 1 0 0 1-.1-2H15V9c0-.6.4-1 1-1ZM9 6H5v5h4V6Z"></path></svg>
                <span>Add Column</span>
            </button>

            <button type="button" class="sortable-html-grid-field__action sortable-html-grid-field__action--remove-column">
                <svg width="24" height="24" viewBox="0 0 24 24" focusable="false"><path fill-rule="nonzero" d="M19 4a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6c0-1.1.9-2 2-2h14Zm-4 4h-2V6h-2v2H9V6H5v12h4v-2h2v2h2v-2h2v2h4V6h-4v2Zm.3.5 1 1.2-3 2.3 3 2.3-1 1.2L12 13l-3.3 2.6-1-1.2 3-2.3-3-2.3 1-1.2L12 11l3.3-2.5Z"></path></svg>
                <span>Remove Column</span>
            </button>
        </div>
    </div>

    <div class="sortable-html-grid-field__wrapper">
        <div class="sortable-html-grid-field__container">
        </div>

        <template class="sortable-html-grid-field__template">
            <div class="sortable-html-grid-field-item">
                <div class="sortable-html-grid-field-item__controls">
                    <button class="sortable-html-grid-field-item__action sortable-html-grid-field-item__action--edit-item" aria-label="Edit this item"></button>
                    <button class="sortable-html-grid-field-item__action sortable-html-grid-field-item__action--remove-item" aria-label="Remove this item"></button>
                </div>
                <div class="sortable-html-grid-field-item__content"></div>
            </div>
        </template>
    </div>
</div>
