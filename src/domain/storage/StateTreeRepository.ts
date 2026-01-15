import AsyncStorage from '@react-native-async-storage/async-storage';
import { StateTree } from '../models/StateTree';
import { STATE_TREE_KEY } from './keys';
import { migrate } from './migrate';

export class StateTreeRepository {
  static async getTree(): Promise<StateTree> {
    try {
      const raw = await AsyncStorage.getItem(STATE_TREE_KEY);
      if (!raw) {
        return migrate(null);
      }
      const parsed = JSON.parse(raw) as StateTree;
      return migrate(parsed);
    } catch {
      return migrate(null);
    }
  }

  static async setTree(tree: StateTree): Promise<void> {
    try {
      await AsyncStorage.setItem(STATE_TREE_KEY, JSON.stringify(tree));
    } catch (error) {
      console.error('Failed to save state tree:', error);
    }
  }

  static async updateTree(recipeFn: (tree: StateTree) => StateTree): Promise<StateTree> {
    const current = await this.getTree();
    const next = recipeFn(current);
    await this.setTree(next);
    return next;
  }
}
