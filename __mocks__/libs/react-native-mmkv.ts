const mockCreateMMKV = () => {
  const store = new Map<string, boolean | number | string | ArrayBuffer>();

  return {
    id: 'mock',
    get length() {
      return store.size;
    },
    get size() {
      return store.size;
    },
    get byteSize() {
      return store.size;
    },
    isReadOnly: false,
    isEncrypted: false,
    set: (key: string, value: boolean | number | string | ArrayBuffer) => {
      store.set(key, value);
    },
    getBoolean: (key: string) => {
      const value = store.get(key);
      return typeof value === 'boolean' ? value : undefined;
    },
    getString: (key: string) => {
      const value = store.get(key);
      return typeof value === 'string' ? value : undefined;
    },
    getNumber: (key: string) => {
      const value = store.get(key);
      return typeof value === 'number' ? value : undefined;
    },
    getBuffer: (key: string) => {
      const value = store.get(key);
      return value instanceof ArrayBuffer ? value : undefined;
    },
    contains: (key: string) => store.has(key),
    remove: (key: string) => store.delete(key),
    getAllKeys: () => Array.from(store.keys()),
    clearAll: () => {
      store.clear();
    },
    recrypt: () => undefined,
    trim: () => undefined,
    addOnValueChangedListener: () => ({ remove: () => undefined }),
  };
};

jest.mock('react-native-mmkv', () => ({
  createMMKV: mockCreateMMKV,
}));
