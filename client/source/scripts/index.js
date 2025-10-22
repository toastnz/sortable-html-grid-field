/*------------------------------------------------------------------
Import styles
------------------------------------------------------------------*/

import 'styles/index.scss';

/*------------------------------------------------------------------
Import modules
------------------------------------------------------------------*/

import DomObserverController from 'domobserverjs';

/*------------------------------------------------------------------
Classes
------------------------------------------------------------------*/

class GridItemController {
  constructor(element, order = 0) {
    // Store the events here
    this.events = {};

    this.order = order;
    this.dragging = false;
    this.content = JSON.stringify('');

    this.element = element;

    // Bind methods and store references
    this.boundOnDragStart = this.onDragStart.bind(this);
    this.boundOnDragOver = this.onDragOver.bind(this);

    this.element.addEventListener('mousedown', this.boundOnDragStart, { passive: false });
    this.element.addEventListener('mouseenter', this.boundOnDragOver, { passive: true });

    this.ghost = this.element.cloneNode(true);
    this.ghost.classList.add('ghost');

    // Append ghost to the same parent as the element
    this.element.parentElement.appendChild(this.ghost);

    this.update();

    this.SizeObserver = new ResizeObserver(() => this.updateGhostPosition());
    this.SizeObserver.observe(this.element);

    this.ContentObserver = new MutationObserver(() => this.updateGhost());
    this.ContentObserver.observe(this.element, { childList: true, subtree: true, characterData: true });
  }

  onDragStart() {
    this.dragging = true;
    this.ghost.classList.add('dragging');
    this.element.classList.add('dragging');
    this.element.dispatchEvent(new CustomEvent('item-drag-start', { detail: this, bubbles: true }));
  }

  onDragEnd() {
    this.dragging = false;
    this.element.classList.remove('dragging');
    this.ghost.classList.remove('dragging', 'dragged');
  }

  onDragOver() {
    if (this.dragging) return;
    this.element.dispatchEvent(new CustomEvent('item-drag-enter', { detail: this, bubbles: true }));
  }

  applyOrderStyle() {
    this.element.style.setProperty('--_order', this.order);
  }

  update() {
    this.applyOrderStyle();
    this.updateGhostContent();
    this.updateGhostPosition();
  }

  updateGhost() {
    this.updateGhostContent();
    this.updateGhostPosition();
  }

  updateGhostContent() {
    if (this.ghost.innerHTML !== this.element.innerHTML) {
      this.ghost.innerHTML = this.element.innerHTML;
    }
  }

  updateGhostPosition() {
    requestAnimationFrame(() => {
      this.ghost.style.setProperty('--_x-position', `${this.element.offsetLeft}px`);
      this.ghost.style.setProperty('--_y-position', `${this.element.offsetTop}px`);
      this.ghost.style.setProperty('--_height', `${this.element.offsetHeight}px`);
      this.ghost.style.setProperty('--_width', `${this.element.offsetWidth}px`);
    });
  }

  remove() {
    this.element.removeEventListener('mousedown', this.boundOnDragStart);
    this.element.removeEventListener('mouseenter', this.boundOnDragOver);
    this.SizeObserver.disconnect();
    this.ContentObserver.disconnect();
    this.ghost.remove();
    this.element.remove();
  }

  setContent(html = '') {
    this.content = JSON.stringify(String(html || ''));
    this.callback('setContent');
  }

  getContent() {
    try {
      const content = this.content ? JSON.parse(this.content) : '';
      return content;
    } catch (e) {
      return '';
    }
  }

  callback(type, data = false) {
    // run the callback functions
    if (this.events[type]) this.events[type].forEach((event) => event(data));
  }

  on(event, func) {
    // If we loaded an event and it's not the on event and we also loaded a function
    if (event && event != 'on' && event != 'callback' && func && typeof func == 'function') {
      if (this.events[event] == undefined) this.events[event] = [];
      // Push a new event to the event array
      this.events[event].push(func);
    }
  }
}

class GridController {
  constructor(container) {
    // Store the events here
    this.events = {};

    this.container = container;
    this.items = [];
    // this.items = [...container.children].map((el, index) => new GridItemController(el, index));

    this.timeouts = {};

    this.itemBeingDragged = null;
    this.isDragging = false;

    window.addEventListener('mouseup', (e) => this.onDragEnd(e));

    this.container.addEventListener('item-drag-start', (e) => this.onDragStart(e));

    this.container.addEventListener('item-drag-enter', (e) => {
      if (!this.isDragging) return;
      const targetItem = e.detail;
      if (targetItem === this.itemBeingDragged) return;

      const targetOrder = targetItem.order;
      const draggedOrder = this.itemBeingDragged.order;

      if (draggedOrder < targetOrder) {
        // Moving down: shift items between dragged and target up by 1
        this.items.filter((otherItem) =>
          otherItem !== this.itemBeingDragged &&
          otherItem.order > draggedOrder &&
          otherItem.order <= targetOrder
        ).forEach(otherItem => otherItem.order -= 1);
      } else {
        // Moving up: shift items between target and dragged down by 1
        this.items.filter((otherItem) =>
          otherItem !== this.itemBeingDragged &&
          otherItem.order >= targetOrder &&
          otherItem.order < draggedOrder
        ).forEach(otherItem => otherItem.order += 1);
      }

      this.itemBeingDragged.order = targetOrder;

      this.updateGridOrder();
    });
  }

  getColumnCount() {
    return parseInt(getComputedStyle(this.container).getPropertyValue('--_columns'), 10);
  }

  setColumnCount(count) {
    const columns = parseInt(count, 10);
    if (isNaN(columns) || columns < 1) return;
    this.container.style.setProperty('--_columns', columns);
    this.callback('setColumnCount', columns);
    this.change();
  }

  addColumn() {
    const currentColumns = this.getColumnCount();
    this.container.style.setProperty('--_columns', currentColumns + 1);

    this.callback('addColumn');
    this.change();
  }

  removeColumn() {
    const currentColumns = this.getColumnCount();
    if (currentColumns > 1) {
      this.container.style.setProperty('--_columns', currentColumns - 1);
    }

    this.callback('removeColumn');
    this.change();
  }

  onDragEnd() {
    if (!this.isDragging) return;
    this.callback('dragEnd', this.itemBeingDragged);

    this.items.forEach((item) => item.onDragEnd());

    this.itemBeingDragged.ghost.classList.add('dragged');

    this.isDragging = false;
    this.itemBeingDragged = null;

    this.timeouts.dragEnd = setTimeout(() => {
      this.container.classList.remove('dragging');
    }, 500);

    this.finaliseGridOrder();
  }

  onDragStart(e) {
    clearTimeout(this.timeouts.dragEnd);
    this.isDragging = true;
    this.itemBeingDragged = e.detail;
    this.container.classList.add('dragging');

    this.callback('dragStart', this.itemBeingDragged);
  }

  updateGridOrder() {
    this.items.forEach((item) => item.update());

    this.callback('updateGridOrder', this.items);
    this.change();
  }

  finaliseGridOrder() {
    // Reorder the items array based on their order property
    this.items.sort((a, b) => a.order - b.order);

    // Normalise orders from 0
    this.items.forEach((item, index) => {
      item.order = index;
      item.update();
    });

    this.callback('finaliseGridOrder', this.items);
    this.change();
  }

  addItem(element) {
    // Validate element
    if (!(element instanceof HTMLElement)) return;
    // Avoid adding duplicates
    if (this.items.find((item) => item.element === element)) return;

    // Append to container
    this.container.appendChild(element);

    // Create a new GridItemController
    const Item = new GridItemController(element, this.items.length);

    // Add new item to the end of the list
    this.items.push(Item);

    // Update the grid order
    this.updateGridOrder();

    this.callback('addItem', Item);

    this.change();

    // Return the new item
    return Item;
  }

  removeItem(Item) {
    if (!confirm('Are you sure you want to remove this item?')) return;
    // Validate Item
    if (!(Item instanceof GridItemController)) return;
    if (!this.items.includes(Item)) return;

    // Remove the item from the array
    this.items = this.items.filter((item) => item !== Item);

    // Remove the item from the DOM
    Item.remove();

    // Update the grid order
    this.finaliseGridOrder();

    this.callback('removeItem', Item);
    this.change();
  }

  setEditingItem(Item = null) {
    // Clear editing state from all items
    this.items.forEach((I) => {
      I.ghost.classList.remove('editing');
      I.element.classList.remove('editing');
    });

    this.editingItem = Item;

    if (!(Item instanceof GridItemController)) return;
    if (!this.items.includes(Item)) return;

    Item.ghost.classList.add('editing');
    Item.element.classList.add('editing');

    this.callback('setEditingItem', Item);
  }

  getEditingItem() {
    return this.editingItem;
  }

  getJSON() {
    return JSON.stringify({
      columns: this.getColumnCount(),
      items: this.items.map((item) => item.getContent()),
    });
  }

  change() {
    // if there is no event listener for change, do nothing
    if (!this.events.change) return;

    clearTimeout(this.timeouts.change);

    this.timeouts.change = setTimeout(() => {
      this.callback('change', this.getJSON());
    }, 100);
  }

  callback(type, data = false) {
    // run the callback functions
    if (this.events[type]) this.events[type].forEach((event) => event(data));
  }

  on(event, func) {
    // If we loaded an event and it's not the on event and we also loaded a function
    if (event && event != 'on' && event != 'callback' && func && typeof func == 'function') {
      if (this.events[event] == undefined) this.events[event] = [];
      // Push a new event to the event array
      this.events[event].push(func);
    }
  }
}

/*------------------------------------------------------------------
Document Setup
------------------------------------------------------------------*/

const DomObserver = new DomObserverController();

function getContentTemplate(template) {
  if ('content' in document.createElement('template')) {
    return template.content.firstElementChild.cloneNode(true);
  }
}

function addItemToGrid(Grid, template, html = '') {
  // Create a new item from the template
  const Item = Grid.addItem(template);

  // Find the item content area
  const content = Item.element.querySelector('.sortable-html-grid-field-item__content');

  // Any time the item's content is set, update the content area's innerHTML
  Item.on('setContent', () => {
    // Set the content of the new item
    content.innerHTML = Item.getContent();
    const text = content.innerText;
    content.innerHTML = text.length > 100 ? text.substring(0, 100) + '...' : text;

    // Notify the grid of a change
    Grid.finaliseGridOrder();
  });

  Item.setContent(html);

  return Item;
}

function initItem(Item, Grid, HTMLEditor) {
  // Find the action buttons
  const editItemButton = Item.element.querySelector('.sortable-html-grid-field-item__action--edit-item');
  const removeItemButton = Item.element.querySelector('.sortable-html-grid-field-item__action--remove-item');

  removeItemButton.addEventListener('click', () => Grid.removeItem(Item));

  editItemButton.addEventListener('click', () => {
    // Set the editor content to the item's content
    HTMLEditor.setContent(Item.getContent());
    // Focus the editor
    HTMLEditor.focus();
    // Tell the grid which item is being edited
    Grid.setEditingItem(Item);
  });
}

// Watch for iframes inside the Sortable HTML Grid Field area
DomObserver.observe('.sortable-html-grid-field iframe', (iframes) => {
  iframes.forEach((iframe) => {
    const field = iframe.closest('.sortable-html-grid-field');
    const input = field.querySelector('input.sortable-html-grid-field-input');
    const textarea = field.querySelector('textarea.sortable-html-grid-field-editor');
    const HTMLEditor = window.tinymce.get(textarea.id);

    if (!HTMLEditor) return;

    const form = field.closest('form');
    const container = field.querySelector('.sortable-html-grid-field__container');
    const template = field.querySelector('.sortable-html-grid-field__template');
    const addItemButton = field.querySelector('.sortable-html-grid-field__action--add-item');
    const updateItemButton = field.querySelector('.sortable-html-grid-field__action--update-item');
    const addColumnButton = field.querySelector('.sortable-html-grid-field__action--add-column');
    const removeColumnButton = field.querySelector('.sortable-html-grid-field__action--remove-column');

    // Initialize the grid
    const Grid = new GridController(container);

    Grid.on('change', (JSON) => {
      input.value = JSON;
      form.dispatchEvent(new Event('change'));
    });

    addColumnButton.addEventListener('click', () => Grid.addColumn());
    removeColumnButton.addEventListener('click', () => Grid.removeColumn());

    addItemButton.addEventListener('click', () => {
      // Create a new item from the template
      const Item = addItemToGrid(Grid, getContentTemplate(template), HTMLEditor.getContent())

      // Initialize the item
      initItem(Item, Grid, HTMLEditor);

      // Clear the editor content
      HTMLEditor.setContent('');
    });

    updateItemButton.addEventListener('click', () => {
      const Item = Grid.getEditingItem();
      if (!(Item instanceof GridItemController)) return;

      // Update the item's content
      Item.setContent(HTMLEditor.getContent());

      // Clear the editor content
      HTMLEditor.setContent('');

      // Clear the editing item state
      Grid.setEditingItem(null);

      Grid.updateGridOrder();
    });

    // Initialize from existing input value
    if (!input.value) return;

    // Initialize the grid from the input value
    try {
      // Parse the input value
      const data = JSON.parse(input.value);
      // Destructure the data
      const { columns, items } = data;

      // If there are no items, do nothing
      if (!items || !Array.isArray(items)) return;

      // Add each item to the grid
      items.forEach((itemContent) => {
        const Item = addItemToGrid(Grid, getContentTemplate(template), itemContent);
        initItem(Item, Grid, HTMLEditor);
      });

      // Set the initial column count
      if (columns) Grid.setColumnCount(parseInt(columns, 10));
    } catch (e) { /* Do nothing */ }
  });
});
