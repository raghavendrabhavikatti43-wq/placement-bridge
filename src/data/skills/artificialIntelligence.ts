import { SkillLearningContent } from './types';

export const artificialIntelligenceData: SkillLearningContent = {
  skill: 'Artificial Intelligence',
  whatItIs:
    'Artificial intelligence is building programs that make decisions or predictions that normally need human judgement. Machine learning is the part where the program learns its rules from data, and deep learning is the part of that which uses many-layered neural networks.',
  howItWorks: {
    summary:
      'A typical machine learning project runs in 6 steps. The main families are search (BFS, A*, minimax), supervised learning (labelled data, e.g. spam detection), unsupervised learning (no labels, e.g. clustering) and reinforcement learning (learning from rewards).',
    keyPoints: [
      '1. Collect and clean the data',
      '2. Turn it into numeric features and scale them',
      '3. Split it into training and test sets',
      '4. Train a model by reducing its error on the training set',
      '5. Measure it on the test set, which it has never seen',
      '6. Deploy it and keep monitoring it',
    ],
    exampleLabel: 'Example, a single neuron',
    exampleCode: `def neuron(inputs, weights, bias):
    z = sum(x * w for x, w in zip(inputs, weights)) + bias
    return max(0, z)  # ReLU activation`,
  },
  lessons: [
    {
      title: 'Lesson 1: What AI actually is',
      summary:
        'A normal program follows rules that a human wrote; an AI program either searches through possible answers or learns its rules from examples. Narrow AI does one kind of task (recommending videos, recognising number plates); General AI is a research goal matching humans across almost all tasks.',
      details: [
        'Artificial intelligence: the whole field, including search, planning and hand-written expert systems.',
        'Machine learning: the part of AI that learns patterns from data.',
        'Deep learning: the part of machine learning that uses neural networks with many layers.',
        'Generative AI: largely deep learning that produces new text, images, audio or code.',
      ],
      codeBlocks: [
        {
          label: 'Rule-based vs learned threshold',
          code: `# Rule based: the human picks the threshold
def passed_rule(marks):
    return marks >= 40

# Learned: the program finds the threshold from examples
data = [(22, False), (31, False), (38, False), (41, True), (55, True), (78, True)]
highest_fail = max(m for m, ok in data if not ok)
lowest_pass = min(m for m, ok in data if ok)
threshold = (highest_fail + lowest_pass) / 2
print(threshold)`,
          output: '39.5',
        },
      ],
      commonMistakes: [
        'Saying AI and machine learning are the same thing',
        'Using machine learning where a simple rule is enough (e.g. calculating GST)',
        'Believing a model understands its task. It optimises a measurable objective, which may differ from what you wanted',
      ],
    },
    {
      title: 'Lesson 2: Search algorithms',
      summary:
        'Many AI problems are about finding a path from a starting state to a goal state. You need four things: the initial state, the moves allowed, a test for the goal, and (sometimes) the cost of each move. A* ranks each state by f(n) = g(n) + h(n), where g is cost paid and h is estimated cost remaining (admissible if it never overestimates; Manhattan distance is admissible and consistent on a 4-direction grid).',
      tables: [
        {
          headers: ['Algorithm', 'How it explores', 'Shortest path?', 'Structure used'],
          rows: [
            ['BFS', 'Level by level', 'Yes, when every move costs the same', 'Queue'],
            ['DFS', 'As deep as possible first', 'No', 'Stack or recursion'],
            ['Uniform cost (Dijkstra)', 'Cheapest total so far first', 'Yes, with non-negative costs', 'Priority queue'],
            ['Greedy best-first', 'Looks closest to the goal first', 'No', 'Priority queue'],
            ['A*', 'Cost so far + estimated cost left', 'Yes, with a suitable heuristic', 'Priority queue'],
          ],
        },
      ],
      codeBlocks: [
        {
          code: `from collections import deque

graph = {
    'Home': ['Park', 'Market'],
    'Park': ['School'],
    'Market': ['School', 'Station'],
    'School': ['College'],
    'Station': [],
    'College': [],
}

def bfs(start, goal):
    queue = deque([[start]])
    seen = {start}
    while queue:
        path = queue.popleft()
        node = path[-1]
        if node == goal:
            return path
        for nxt in graph[node]:
            if nxt not in seen:
                seen.add(nxt)
                queue.append(path + [nxt])
    return None

print(bfs('Home', 'College'))`,
          output: "['Home', 'Park', 'School', 'College']",
        },
      ],
      commonMistakes: [
        'Forgetting the visited set, which causes infinite loops on graphs with cycles',
        'Using BFS when moves have different costs',
        'Using a heuristic that overestimates and then expecting A* to return the shortest path',
      ],
    },
    {
      title: 'Lesson 3: Data, features and preprocessing',
      summary:
        'A model is only as good as its data. Each row is an example, each input column is a feature, and the column you predict is the label. Min-max normalisation scales to [0, 1] via (x - min)/(max - min); standardisation gives mean 0 and std 1 via (x - mean)/std. Data leakage happens when test-set information reaches the model during training — always compute median, min, max and mean on the training set only.',
      details: [
        '1. Missing values: drop the row, or fill it with the median or most common value.',
        '2. Categories: convert text to numbers (one-hot encoding turns branch into is_CSE, is_ECE, is_MECH).',
        '3. Scaling: put features on comparable ranges so salary in lakhs doesn’t drown out CGPA.',
        '4. Splitting: keep a test set aside before training, commonly 20% of the data.',
      ],
      codeBlocks: [
        {
          code: `cgpa = [6.0, 7.5, None, 9.0]

known = sorted(x for x in cgpa if x is not None)
median = known[len(known) // 2]
filled = [median if x is None else x for x in cgpa]

lo, hi = min(filled), max(filled)
scaled = [round((x - lo) / (hi - lo), 2) for x in filled]

print(filled)
print(scaled)`,
          output: `[6.0, 7.5, 7.5, 9.0]
[0.0, 0.5, 0.5, 1.0]`,
        },
      ],
      commonMistakes: [
        'Scaling before splitting the data',
        'Keeping a feature that reveals the answer, such as offer_letter_date when predicting placement',
        'Encoding unordered categories as 1, 2, 3 for a linear model, which invents an ordering',
      ],
    },
    {
      title: 'Lesson 4: Supervised learning: regression and classification',
      summary:
        'Supervised learning trains on examples with correct answers. If the answer is a number, it is regression (linear regression fits y = mx + c). If it is a category, it is classification. Logistic regression is a classifier using sigmoid 1 / (1 + e^-z). k-nearest neighbours (kNN) classifies by majority vote of the k closest examples. Decision trees ask yes/no questions; random forests combine many trees.',
      codeBlocks: [
        {
          label: 'Least-squares linear regression',
          code: `hours = [1, 2, 3, 4, 5]
score = [52, 57, 62, 67, 72]

n = len(hours)
mx, my = sum(hours) / n, sum(score) / n
m = sum((x - mx) * (y - my) for x, y in zip(hours, score)) / sum((x - mx) ** 2 for x in hours)
c = my - m * mx

print(m, c)
print(m * 8 + c)`,
          output: `5.0 47.0
87.0`,
        },
        {
          label: 'k-nearest neighbours (kNN)',
          code: `from collections import Counter

train = [(1.0, 'fail'), (2.0, 'fail'), (3.0, 'fail'), (6.0, 'pass'), (7.0, 'pass'), (8.0, 'pass')]

def knn(x, k=3):
    nearest = sorted(train, key=lambda p: abs(p[0] - x))[:k]
    return Counter(label for _, label in nearest).most_common(1)[0][0]

print(knn(2.5))
print(knn(6.4))`,
          output: `fail
pass`,
        },
      ],
      commonMistakes: [
        'Calling logistic regression a regression task in an interview',
        'Choosing k = 1 for kNN on noisy data, so a single bad point decides the answer',
        'Using kNN without scaling the features, since it depends on distance',
      ],
    },
    {
      title: 'Lesson 5: Unsupervised learning and clustering',
      summary:
        'Unsupervised learning has no correct answers to learn from — it looks for structure in data (like sorting mixed coins by size and colour). Main tasks: clustering, dimensionality reduction (e.g. PCA), and anomaly detection. To choose k in k-means, plot within-cluster error for k = 1, 2, 3... and look for the elbow, or compare silhouette scores.',
      details: [
        'k-means steps:',
        '1. Choose k and place k starting centroids.',
        '2. Assign every point to its nearest centroid.',
        '3. Move each centroid to the mean of its assigned points.',
        '4. Repeat steps 2 and 3 until assignments stop changing.',
      ],
      codeBlocks: [
        {
          code: `points = [1, 2, 3, 20, 21, 22]
centroids = [1.0, 3.0]

for step in range(5):
    groups = [[] for _ in centroids]
    for p in points:
        i = min(range(len(centroids)), key=lambda j: abs(p - centroids[j]))
        groups[i].append(p)
    new = [sum(g) / len(g) if g else c for g, c in zip(groups, centroids)]
    if new == centroids:
        break
    centroids = new

print(groups)
print(centroids)`,
          output: `[[1, 2, 3], [20, 21, 22]]
[2.0, 21.0]`,
        },
      ],
      commonMistakes: [
        'Assuming clusters have a meaning by themselves. A human still has to interpret them',
        'Using k-means on long, curved or very unevenly sized clusters, where it performs poorly',
        'Confusing kNN (supervised, k is number of neighbours) with k-means (unsupervised, k is number of clusters)',
      ],
    },
    {
      title: 'Lesson 6: Evaluating a model',
      summary:
        'Start classification evaluation with the confusion matrix (TP, FN, FP, TN). Which metric matters depends on error cost: in cancer screening, recall leads; in a spam filter, precision leads. For regression, use MAE, RMSE or R². Use k-fold cross-validation so a single train/test split isn’t just lucky.',
      details: [
        'Accuracy = (TP + TN) / all',
        'Precision = TP / (TP + FP)',
        'Recall = TP / (TP + FN)',
        'F1 = 2 × precision × recall / (precision + recall)',
      ],
      tables: [
        {
          headers: ['', 'Predicted sick', 'Predicted healthy'],
          rows: [
            ['Actually sick', 'True positive (TP)', 'False negative (FN)'],
            ['Actually healthy', 'False positive (FP)', 'True negative (TN)'],
          ],
        },
      ],
      codeBlocks: [
        {
          code: `actual    = [1, 1, 1, 1, 0, 0, 0, 0, 0, 0]
predicted = [1, 1, 1, 0, 1, 0, 0, 0, 0, 0]

pairs = list(zip(actual, predicted))
tp = pairs.count((1, 1))
fn = pairs.count((1, 0))
fp = pairs.count((0, 1))
tn = pairs.count((0, 0))

precision = tp / (tp + fp)
recall = tp / (tp + fn)
print(tp, fn, fp, tn)
print((tp + tn) / len(pairs))
print(precision, recall, 2 * precision * recall / (precision + recall))`,
          output: `3 1 1 5
0.8
0.75 0.75 0.75`,
        },
      ],
      commonMistakes: [
        'Reporting only accuracy on imbalanced data',
        'Evaluating on the training set',
        'Tuning the model again and again against the test set. Use a validation set for tuning',
      ],
    },
    {
      title: 'Lesson 7: Overfitting, underfitting and gradient descent',
      summary:
        'Underfitting fails both training and test; overfitting memorises training data and fails test (the bias-variance tradeoff). A model improves during training by measuring error with a loss function and taking small downhill steps using gradient descent: w = w - learning_rate × gradient.',
      tables: [
        {
          headers: ['Fit', 'Training score', 'Test score', 'Typical fixes'],
          rows: [
            ['Underfitting', 'Low', 'Low', 'More useful features, a more flexible model, longer training'],
            ['Good fit', 'High', 'High', 'None needed'],
            ['Overfitting', 'Very high', 'Much lower', 'More data, a simpler model, regularisation, dropout, early stopping'],
          ],
        },
      ],
      codeBlocks: [
        {
          code: `# Learn w in y = w * x, where the true w is 3
xs = [1, 2, 3]
ys = [3, 6, 9]

w, lr = 0.0, 0.05
for epoch in range(1, 31):
    grad = sum(2 * (w * x - y) * x for x, y in zip(xs, ys)) / len(xs)
    w -= lr * grad
    if epoch in (1, 5, 30):
        print(epoch, round(w, 3))`,
          output: `1 1.4
5 2.87
30 3.0`,
        },
      ],
      commonMistakes: [
        'Celebrating a 99% training score without looking at the test score',
        'Adding more layers to fix a model that is already overfitting',
        'Not shrinking the learning rate when the loss oscillates or explodes',
      ],
    },
    {
      title: 'Lesson 8: Neural networks and deep learning',
      summary:
        'A neural network is built from neurons that multiply inputs by weights, add a bias and apply a non-linear activation function (ReLU, Sigmoid, Softmax). Training uses a forward pass, loss calculation, backpropagation (chain rule for gradients), and an optimiser. One full pass over training data is an epoch, fed in batches.',
      details: [
        'CNNs detect local patterns and are widely used for images.',
        'RNNs and LSTMs read sequences one step at a time.',
        'Transformers use attention to relate all parts of a sequence to each other (basis of modern LLMs).',
      ],
      codeBlocks: [
        {
          label: 'Solving XOR with one hidden layer of two ReLU neurons',
          code: `def relu(z):
    return max(0, z)

def xor_net(a, b):
    h1 = relu(a + b)       # how many inputs are on
    h2 = relu(a + b - 1)   # fires only when both are on
    return h1 - 2 * h2

for a in (0, 1):
    for b in (0, 1):
        print(a, b, xor_net(a, b))`,
          output: `0 0 0
0 1 1
1 0 1
1 1 0`,
        },
      ],
      commonMistakes: [
        'Reaching for deep learning on a few hundred rows of tabular data, where a random forest is often better',
        'Saying backpropagation updates the weights. It computes the gradients, and the optimiser applies them',
      ],
    },
    {
      title: 'Lesson 9: Language models and natural language processing',
      summary:
        'NLP splits text into tokens and represents them numerically — from bag-of-words to dense embeddings compared with cosine similarity. A large language model (LLM) is a transformer trained to predict the next token, then tuned to follow instructions.',
      details: [
        'Prompt: the input you give the model.',
        'Context window: how many tokens it can consider at once.',
        'Temperature: how random the choice of the next token is.',
        'Hallucination: fluent output that is false.',
        'Fine-tuning: further training on data for a specific task.',
        'RAG: retrieval-augmented generation, which fetches relevant documents and gives them to the model (like an open-book exam).',
      ],
      codeBlocks: [
        {
          code: `import math

vec = {
    'exam':    [0.9, 0.8, 0.1],
    'test':    [0.8, 0.9, 0.2],
    'biryani': [0.1, 0.0, 0.9],
}

def cosine(a, b):
    dot = sum(x * y for x, y in zip(a, b))
    return dot / (math.hypot(*a) * math.hypot(*b))

print(round(cosine(vec['exam'], vec['test']), 2))
print(round(cosine(vec['exam'], vec['biryani']), 2))`,
          output: `0.99
0.16`,
        },
      ],
      commonMistakes: [
        'Treating model output as verified fact',
        'Assuming fine-tuning is the way to add fresh facts. RAG is usually simpler and easier to update',
        'Sending personal or confidential data to a third-party model without checking how it is handled',
      ],
    },
    {
      title: 'Lesson 10: Building an AI project for placements, and ethics',
      summary:
        'A small finished project impresses interviewers more than a list of courses (e.g. placement predictor or resume-skill matcher). Always build a dumb baseline first so you know how much your model actually adds. Responsible AI requires checking bias across groups, privacy/consent, explainability and human oversight.',
      details: [
        '1. State the problem in one sentence, including what is predicted.',
        '2. Get data and look at it before modelling.',
        '3. Build a baseline (e.g. always predicting the majority class).',
        '4. Train a simple model and compare it with the baseline.',
        '5. Study the examples it gets wrong and improve the features.',
        '6. Wrap it in a small API or web page.',
        '7. Write up the data, the metric, the result and the limitations.',
      ],
      codeBlocks: [
        {
          code: `from collections import Counter

labels = ['placed'] * 80 + ['not placed'] * 20
guess, count = Counter(labels).most_common(1)[0]
print(guess, count / len(labels))`,
          output: 'placed 0.8',
        },
      ],
      commonMistakes: [
        'Copying a tutorial project and being unable to explain why each step exists',
        'Removing a sensitive column like gender and assuming bias is gone. Other columns can act as proxies for it',
      ],
    },
  ],
  moreInterviewQuestions: [
    {
      q: 'What is the difference between a parameter and a hyperparameter?',
      a: 'Parameters, such as weights, are learned from data. Hyperparameters, such as the learning rate or k in kNN, are set before training.',
    },
    {
      q: 'What is regularisation?',
      a: 'A penalty on model complexity that reduces overfitting. L1 can push weights to exactly zero, while L2 shrinks them smoothly.',
    },
    {
      q: 'What is cross-validation used for?',
      a: 'Estimating how well a model generalises by training and testing on several different splits.',
    },
    {
      q: 'Bagging vs boosting?',
      a: 'Bagging trains models independently on resampled data and combines them. Boosting trains them in sequence, each correcting the errors of the earlier ones.',
    },
    {
      q: 'How do you handle imbalanced classes?',
      a: 'Use precision, recall or F1, and try class weights or resampling of the training set.',
    },
    {
      q: 'What is the vanishing gradient problem?',
      a: 'Gradients become very small as they pass back through many layers, so early layers learn slowly. ReLU and residual connections help.',
    },
    {
      q: 'What is dropout?',
      a: 'Randomly switching off neurons during training so the network doesn’t depend too heavily on any one of them.',
    },
    {
      q: 'What is transfer learning?',
      a: 'Starting from a model trained on a large general dataset and adapting it to a smaller, specific task.',
    },
    {
      q: 'What is the curse of dimensionality?',
      a: 'As features increase, data becomes sparse and distances become less informative, so much more data is needed.',
    },
    {
      q: 'Explain attention in one line.',
      a: 'Each token computes how relevant every other token is to it and builds its representation as a weighted mix of them.',
    },
  ],
  howChallengesAreSolved: [
    'Manhattan Heuristic: |x1 - x2| + |y1 - y2|, the grid distance A* uses to estimate what is left.',
    'Robot Maze BFS: explore the grid level by level. The first time BFS reaches the goal is the shortest path.',
    "Minimax Game: recurse to the leaves, then take max on your turns and min on the opponent's.",
    'Nearest Neighbour Classifier: find the training point closest to the query and copy its label.',
    'Model Accuracy: correct predictions / total predictions × 100.',
    'Min Max Normalizer: (x - min) / (max - min) puts every value between 0 and 1. Equal values need a special case to avoid dividing by zero.',
    'ReLU Neuron: compute the weighted sum plus bias, then replace a negative result with 0.',
    'K Means Assignment: give each point the index of its nearest centroid. This is the assignment step of k-means.',
    'Spam Word Scorer: count the share of words that are spam keywords and compare it to a 30% threshold.',
    'Gradient Descent Steps: for (x - 5)², the slope is 2(x - 5). Each step moves x against the slope by 0.1 × slope.',
  ],
  interviewQuestions: [
    {
      q: 'What is overfitting?',
      a: 'The model memorises the training data and performs poorly on new data.',
    },
    {
      q: 'Is high accuracy always good?',
      a: 'No. If 99% of emails are not spam, a model that never flags spam scores 99%. Check precision and recall.',
    },
    {
      q: 'What does the learning rate do?',
      a: 'It sets the step size. Too high overshoots, too low trains slowly.',
    },
  ],
};
