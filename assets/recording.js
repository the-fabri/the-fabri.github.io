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
      "output": "↗ Queued #2 for @builder"
    }
  ],
  [
    {
      "actor": "builder",
      "command": "cstm inbox --id 2 --json-output",
      "message": {
        "id": 2,
        "from": "reviewer",
        "to": "builder",
        "body": "Which file should I review?",
        "reply_to": null
      }
    }
  ],
  [
    {
      "actor": "builder",
      "command": "cstm reply 2 'Start with src/store.rs.'",
      "output": "↗ Queued #3 for @reviewer"
    }
  ],
  [
    {
      "actor": "reviewer",
      "command": "cstm inbox --id 3 --json-output",
      "message": {
        "id": 3,
        "from": "builder",
        "to": "reviewer",
        "body": "Start with src/store.rs.",
        "reply_to": 2
      }
    }
  ]
];
