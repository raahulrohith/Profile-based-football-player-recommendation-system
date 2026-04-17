import os
import pickle

import joblib
import numpy as np
from minisom import MiniSom
from scipy.spatial.distance import braycurtis, cosine
from sklearn.decomposition import PCA
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import StandardScaler

from .config import (
    PCA_PIPELINE_PATH,
    PCA_RANDOM_STATE,
    PCA_VARIANCE_RATIO,
    SOM_GRID_SIZE,
    SOM_ITERATIONS,
    SOM_LEARNING_RATE_VALUES,
    SOM_PATH,
    SOM_RANDOM_SEED,
    SOM_SIGMA_VALUES,
)


def delete_cache_file(path):
    if os.path.exists(path):
        os.remove(path)


def train_pca_pipeline(feature_frame, pipeline_path=PCA_PIPELINE_PATH):
    pipeline = Pipeline(
        [
            ("standard scaling", StandardScaler()),
            ("pca", PCA(n_components=PCA_VARIANCE_RATIO, svd_solver="full", random_state=PCA_RANDOM_STATE)),
        ]
    )
    transformed = pipeline.fit_transform(feature_frame)
    joblib.dump(pipeline, pipeline_path)
    return pipeline, transformed


def load_or_train_pca_pipeline(feature_frame, pipeline_path=PCA_PIPELINE_PATH):
    if os.path.exists(pipeline_path):
        try:
            pipeline = joblib.load(pipeline_path)
        except (AttributeError, ImportError, ModuleNotFoundError, pickle.PickleError):
            delete_cache_file(pipeline_path)
            return train_pca_pipeline(feature_frame, pipeline_path)

        scaler = pipeline.named_steps["standard scaling"]
        expected_features = list(getattr(scaler, "feature_names_in_", []))
        current_features = list(feature_frame.columns)

        if expected_features == current_features:
            return pipeline, pipeline.transform(feature_frame)

        delete_cache_file(pipeline_path)

    return train_pca_pipeline(feature_frame, pipeline_path)


def custom_distance(sample, weights_matrix):
    distances = np.zeros(SOM_GRID_SIZE)
    for row_index in range(weights_matrix.shape[0]):
        for column_index in range(weights_matrix.shape[1]):
            weights = weights_matrix[row_index][column_index]
            distances[row_index][column_index] = braycurtis(sample[-3:], weights[-3:]) + cosine(sample[:-3], weights[:-3])
    return distances


def som_matches_input_shape(som_model, expected_input_len):
    return getattr(som_model, "_weights", None) is not None and som_model._weights.shape[2] == expected_input_len


def train_som(feature_matrix, som_path=SOM_PATH):
    input_len = feature_matrix.shape[1]
    best_quantization_error = np.inf
    best_som = None

    for sigma in SOM_SIGMA_VALUES:
        for learning_rate in SOM_LEARNING_RATE_VALUES:
            candidate = MiniSom(
                SOM_GRID_SIZE[0],
                SOM_GRID_SIZE[1],
                input_len,
                sigma=sigma,
                learning_rate=learning_rate,
                random_seed=SOM_RANDOM_SEED,
                activation_distance=custom_distance,
            )
            candidate.random_weights_init(feature_matrix)
            candidate.train(data=feature_matrix, num_iteration=SOM_ITERATIONS, random_order=True, verbose=False)

            quantization_error = candidate.quantization_error(feature_matrix)
            if quantization_error < best_quantization_error:
                best_quantization_error = quantization_error
                best_som = candidate

    joblib.dump(best_som, som_path)
    return best_som


def load_or_train_som(feature_matrix, som_path=SOM_PATH):
    input_len = feature_matrix.shape[1]

    if os.path.exists(som_path):
        try:
            som = joblib.load(som_path)
        except (AttributeError, ImportError, ModuleNotFoundError, pickle.PickleError):
            delete_cache_file(som_path)
            return train_som(feature_matrix, som_path)

        if som_matches_input_shape(som, input_len):
            return som
        delete_cache_file(som_path)

    return train_som(feature_matrix, som_path)


def assign_clusters(feature_matrix, som):
    clusters = np.zeros(feature_matrix.shape[0])
    for index, row in enumerate(feature_matrix):
        winner = som.winner(row)
        clusters[index] = winner[0] * SOM_GRID_SIZE[1] + winner[1]
    return clusters
