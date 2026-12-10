import {test,expect} from 'vitest';
import {exerciseSessionSave} from '../wu06/session-save-fixture';
test('WU06 captured session save, retry, drain and failure contracts',async()=>{expect(await exerciseSessionSave()).toHaveLength(6);});
