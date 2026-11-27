CREATE TABLE user_account (
    id SERIAL PRIMARY KEY,
    username TEXT NOT NULL UNIQUE,
    password TEXT NOT NULL,
    creationDate TEXT
);

CREATE TABLE games (
    username TEXT NOT NULL,
    score DOUBLE PRECISION NOT NULL,
    temps DOUBLE PRECISION NOT NULL,
    nbCoups INTEGER NOT NULL,
    date TEXT NOT NULL,
    replay TEXT
);

INSERT INTO user_account (username, password, creationDate) VALUES ('Tiger Woods', '9f86d081884c7d659a2feaa0c55ad015a3bf4f1b2b0b822cd15d6c15b0f00a08', '17/12/2025');
INSERT INTO games (username, score, temps, nbCoups, date, replay) VALUES ('Tiger Woods', 64.61, 26.334, 11, '2025-12-17 13:55:12', '{"version":1,"shots":[{"level":1,"t":1.0353999998569487,"force":{"x":503.222479375,"y":-820.47144025}},{"level":1,"t":3.662899999856949,"force":{"x":-420.9871531250001,"y":-865.5495791249999}},{"level":2,"t":0.7615,"force":{"x":438.092501,"y":-857.018787625}},{"level":2,"t":3.01739999985695,"force":{"x":375.845729875,"y":-886.0847765000001}},{"level":2,"t":6.185099999904632,"force":{"x":794.8905084171878,"y":-232.84671391752568}},{"level":3,"t":0.44339999985694883,"force":{"x":538.8626704999999,"y":-797.516941375}},{"level":3,"t":3.531399999856949,"force":{"x":281.97663725,"y":-920.2692152500001}},{"level":3,"t":6.578399999856948,"force":{"x":128.46764472919645,"y":-357.2992688220713}},{"level":4,"t":1.164699999809265,"force":{"x":-202.6024092925603,"y":-363.2530108609028}},{"level":4,"t":3.107099999904632,"force":{"x":-257.8192775976869,"y":-796.9879494208221}},{"level":4,"t":4.990899999856948,"force":{"x":750.342351625,"y":-420.52731162500004}}]}');
