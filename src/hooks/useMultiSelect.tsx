import { useState, useCallback, useMemo } from 'react';

function useMultiSelect<T extends Record<string, any>>(
  items: T[] = [],
  keyField: keyof T = 'id'
) {
  const [selectedKeys, setSelectedKeys] = useState<Set<T[keyof T]>>(new Set());

  const toggleItem = useCallback(
    (item: T) => {
      const key = item[keyField];
      setSelectedKeys(prev => {
        const newSet = new Set(prev);
        if (newSet.has(key)) {
          newSet.delete(key);
        } else {
          newSet.add(key);
        }
        return newSet;
      });
    },
    [keyField]
  );

  const toggleAll = useCallback(() => {
    if (selectedKeys.size === items.length) {
      setSelectedKeys(new Set());
    } else {
      setSelectedKeys(new Set(items.map(item => item[keyField])));
    }
  }, [items, selectedKeys.size, keyField]);

  const clearSelection = useCallback(() => {
    setSelectedKeys(new Set());
  }, []);

  const isSelected = useCallback(
    (item: T) => selectedKeys.has(item[keyField]),
    [selectedKeys, keyField]
  );

  const getSelectedData = useCallback(
    () => items.filter(item => selectedKeys.has(item[keyField])),
    [items, selectedKeys, keyField]
  );

  const getSelectedKeys = useCallback(
    () => Array.from(selectedKeys),
    [selectedKeys]
  );

  const selectionState = useMemo(() => {
    if (selectedKeys.size === 0) return 'none';
    if (selectedKeys.size === items.length) return 'all';
    return 'partial';
  }, [selectedKeys.size, items.length]);

  return {
    selectedItems: selectedKeys,
    selectedCount: selectedKeys.size,
    toggleItem,
    toggleAll,
    clearSelection,
    isSelected,
    getSelectedData,
    getSelectedKeys,
    selectionState,
    isAllSelected: selectedKeys.size === items.length,
  };
}

export default useMultiSelect;
