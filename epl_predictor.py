import numpy as np
import pandas as pd
import random
from sklearn.ensemble import RandomForestClassifier
from sklearn.model_selection import train_test_split, cross_val_score
from sklearn.metrics import classification_report

# 1. DATA MINING & SIMULATION
def generate_mock_epl_data(n_matches=1000):
    teams = ['Man City', 'Arsenal', 'Liverpool', 'Aston Villa', 'Spurs', 'Chelsea', 'Man Utd', 'Newcastle']
    data = []
    strength = {team: i for i, team in enumerate(teams)} 

    for i in range(n_matches):
        home = random.choice(teams)
        away = random.choice([t for t in teams if t != home])
        h_score = np.random.poisson(1.5 + (strength[home] * 0.1))
        a_score = np.random.poisson(1.2 + (strength[away] * 0.1))
        # 0: Home Win, 1: Away Win, 2: Draw
        result = 0 if h_score > a_score else (1 if h_score < a_score else 2)
        data.append({'date': i, 'home_team': home, 'away_team': away, 'result': result})
    return pd.DataFrame(data)

# 2. FEATURE ENGINEERING (Elo Ratings)
def engineer_features(df):
    df = df.sort_values('date')
    elo_ratings = {team: 1500 for team in pd.concat([df['home_team'], df['away_team']]).unique()}
    k_factor = 32
    home_elo_list, away_elo_list = [], []
    
    for _, row in df.iterrows():
        h, a, res = row['home_team'], row['away_team'], row['result']
        home_elo_list.append(elo_ratings[h])
        away_elo_list.append(elo_ratings[a])
        
        # Calculate Expected Score
        exp_h = 1 / (1 + 10 ** ((elo_ratings[a] - elo_ratings[h]) / 400))
        actual_h = 1 if res == 0 else (0.5 if res == 2 else 0)
        
        # Update Elo Ratings
        elo_ratings[h] += k_factor * (actual_h - exp_h)
        elo_ratings[a] += k_factor * ((1 - actual_h) - (1 - exp_h))

    df['home_elo'], df['away_elo'] = home_elo_list, away_elo_list
    df['elo_diff'] = df['home_elo'] - df['away_elo']
    return df[['home_elo', 'away_elo', 'elo_diff']], df['result']

# 3. NATURE-INSPIRED OPTIMIZER (Genetic Algorithm)
class GeneticHyperparameterOptimizer:
    def __init__(self, X, y, pop_size=6, generations=4):
        self.X, self.y = X, y
        self.pop_size, self.generations = pop_size, generations
        # Genome: [n_estimators, max_depth]
        self.population = [[random.randint(10, 200), random.randint(2, 20)] for _ in range(pop_size)]

    def fitness(self, ind):
        model = RandomForestClassifier(n_estimators=ind[0], max_depth=ind[1], random_state=42)
        return cross_val_score(model, self.X, self.y, cv=3).mean()

    def evolve(self):
        for gen in range(self.generations):
            scored = sorted([(self.fitness(ind), ind) for ind in self.population], reverse=True, key=lambda x: x[0])
            print(f"Generation {gen} | Best CV Accuracy: {scored[0][0]:.4f}")
            
            # Selection: Carry over top 50%
            next_gen = [ind for _, ind in scored[:self.pop_size//2]]
            
            # Reproduction: Crossover and Mutation
            while len(next_gen) < self.pop_size:
                p1, p2 = random.sample(next_gen[:3], 2)
                child = [p1[0], p2[1]]
                if random.random() < 0.15:
                    child = [random.randint(10, 200), random.randint(2, 20)]
                next_gen.append(child)
            
            self.population = next_gen
            
        return scored[0][1]

if __name__ == "__main__":
    print("--- Initializing Data Mining Pipeline ---")
    raw_df = generate_mock_epl_data(1500)
    X, y = engineer_features(raw_df)
    X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)
    
    print("\n--- Starting Genetic Algorithm Optimization ---")
    optimizer = GeneticHyperparameterOptimizer(X_train, y_train)
    best_params = optimizer.evolve()
    
    final_model = RandomForestClassifier(n_estimators=best_params[0], max_depth=best_params[1])
    final_model.fit(X_train, y_train)
    
    print("\n--- Model Evaluation Report ---")
    y_pred = final_model.predict(X_test)
    print(classification_report(y_test, y_pred, target_names=['Home Win', 'Away Win', 'Draw']))