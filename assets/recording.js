const recording = [
  [
    {
      "actor": "builder",
      "command": "cstm create demo",
      "output": "✓ Created demo"
    },
    {
      "actor": "builder",
      "command": "cstm join demo --as builder",
      "output": "✓ Joined demo as @builder"
    },
    {
      "actor": "reviewer",
      "command": "cstm join demo --as reviewer",
      "output": "✓ Joined demo as @reviewer"
    }
  ],
  [
    {
      "actor": "reviewer",
      "command": "cstm send builder 'Which file should I review?'",
      "output": "↗ Saved to manual inbox #e9c2e6a5-6028-403d-a570-843ac4d465c5 for @builder"
    }
  ],
  [
    {
      "actor": "builder",
      "command": "cstm inbox --id e9c2e6a5-6028-403d-a570-843ac4d465c5 --json-output",
      "message": {
        "id": "e9c2e6a5-6028-403d-a570-843ac4d465c5",
        "from": "reviewer",
        "to": "builder",
        "body": "Which file should I review?",
        "reply_to": null
      },
      "receipt": {
        "before": false,
        "after": true
      }
    }
  ],
  [
    {
      "actor": "builder",
      "command": "cstm reply e9c2e6a5-6028-403d-a570-843ac4d465c5 'Start with src/store.rs.'",
      "output": "↗ Saved to manual inbox #0abc9b1b-c373-438b-8eed-ea36efa93ee6 for @reviewer"
    }
  ],
  [
    {
      "actor": "reviewer",
      "command": "cstm inbox --id 0abc9b1b-c373-438b-8eed-ea36efa93ee6 --json-output",
      "message": {
        "id": "0abc9b1b-c373-438b-8eed-ea36efa93ee6",
        "from": "builder",
        "to": "reviewer",
        "body": "Start with src/store.rs.",
        "reply_to": "e9c2e6a5-6028-403d-a570-843ac4d465c5"
      },
      "receipt": {
        "before": false,
        "after": true
      }
    }
  ]
];
