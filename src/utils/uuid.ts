import 'react-native-get-random-values'; // must be imported before uuid
import { v4 as uuidv4 } from 'uuid';

export const generateId = (): string => uuidv4();
