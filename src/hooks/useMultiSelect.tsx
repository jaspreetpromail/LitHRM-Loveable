
import { useState, useCallback, useMemo } from 'react';

// Generic hook for multi-select functionality
const useMultiSelect = (items:any[] = [], keyField = 'id') => {
  const [selectedItems, setSelectedItems] = useState(new Set());

  const toggleItem = useCallback((item: any) => {
    const key = item[keyField];
    setSelectedItems(prev => {
      const newSet = new Set(prev);
      if (newSet.has(key)) {
        newSet.delete(key);
      } else {
        newSet.add(key);
      }
      return newSet;
    });
  }, [keyField]);

  const toggleAll = useCallback(() => {
    if (selectedItems.size === items.length) {
      setSelectedItems(new Set());
    } else {
      setSelectedItems(new Set(items.map(item => item[keyField])));
    }
  }, [items, selectedItems.size, keyField]);

  const clearSelection = useCallback(() => {
    setSelectedItems(new Set());
  }, []);

  const isSelected = useCallback((item:any) => {
    return selectedItems.has(item[keyField]);
  }, [selectedItems, keyField]);

  const getSelectedData = useCallback(() => {
    return items.filter(item => selectedItems.has(item[keyField]));
  }, [items, selectedItems, keyField]);

  const selectionState = useMemo(() => {
    if (selectedItems.size === 0) return 'none';
    if (selectedItems.size === items.length) return 'all';
    return 'partial';
  }, [selectedItems.size, items.length]);

  return {
    selectedItems,
    selectedCount: selectedItems.size,
    toggleItem,
    toggleAll,
    clearSelection,
    isSelected,
    getSelectedData,
    selectionState,
    isAllSelected: selectedItems.size === items.length,
  };
};

export default useMultiSelect;