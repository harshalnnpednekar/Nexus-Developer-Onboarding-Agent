const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/db');

const Session = sequelize.define('Session', {
  sessionId: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true,
  },
  userId: {
    type: DataTypes.STRING,
    allowNull: true,
    index: true,
  },
  email: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  persona: {
    type: DataTypes.JSON,
    allowNull: false,
  },
  checklist: {
    type: DataTypes.JSON,
    defaultValue: [],
  },
  conversationHistory: {
    type: DataTypes.JSON,
    defaultValue: [],
  },
  sentimentHistory: {
    type: DataTypes.JSON,
    defaultValue: [],
  },
  xp: {
    type: DataTypes.INTEGER,
    defaultValue: 0,
  },
  level: {
    type: DataTypes.INTEGER,
    defaultValue: 1,
  },
  totalXP: {
    type: DataTypes.INTEGER,
    defaultValue: 0,
  },
  status: {
    type: DataTypes.STRING,
    defaultValue: 'in_progress',
  },
  hrEmailSent: {
    type: DataTypes.BOOLEAN,
    defaultValue: false,
  },
  finalScore: {
    type: DataTypes.INTEGER,
    nullable: true,
  },
  finalGrade: {
    type: DataTypes.STRING,
    nullable: true,
  },
  completedAt: {
    type: DataTypes.DATE,
    allowNull: true,
  }
}, {
  timestamps: true,
});

module.exports = Session;
