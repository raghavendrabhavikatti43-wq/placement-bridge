import { SkillLearningContent } from './skills/types';
import { algorithmsData } from './skills/algorithms';
import { dataStructuresData } from './skills/dataStructures';
import { mathematicsData } from './skills/mathematics';
import { artificialIntelligenceData } from './skills/artificialIntelligence';
import { cData } from './skills/c';
import { cppData } from './skills/cpp';
import { javaData } from './skills/java';
import { pythonData } from './skills/python';
import { rubyData } from './skills/ruby';
import { sqlData } from './skills/sql';
import { reactData } from './skills/react';

export type { LearningTable, CodeExample, SkillLesson, SkillLearningContent } from './skills/types';

export const SKILL_LEARNING_CONTENT: Record<string, SkillLearningContent> = {
  Algorithms: algorithmsData,
  'Data Structures': dataStructuresData,
  Mathematics: mathematicsData,
  'Artificial Intelligence': artificialIntelligenceData,
  C: cData,
  'C++': cppData,
  Java: javaData,
  Python: pythonData,
  Ruby: rubyData,
  SQL: sqlData,
  React: reactData,
};
