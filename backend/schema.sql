CREATE DATABASE DevForgePM;
GO

USE DevForgePM;
GO

CREATE TABLE Users (
    UserId INT PRIMARY KEY IDENTITY(1,1),
    Email NVARCHAR(255) UNIQUE NOT NULL,
    Password NVARCHAR(MAX) NOT NULL,
    FullName NVARCHAR(255) NOT NULL,
    CreatedAt DATETIME DEFAULT GETDATE(),
    LastLogin DATETIME
);

CREATE TABLE ProjectTypes (
    TypeId INT PRIMARY KEY IDENTITY(1,1),
    TypeName NVARCHAR(50) NOT NULL -- 'Software Development', 'General Business'
);

INSERT INTO ProjectTypes (TypeName) VALUES ('Software Development'), ('General Business');

CREATE TABLE Projects (
    ProjectId INT PRIMARY KEY IDENTITY(1,1),
    Name NVARCHAR(255) NOT NULL,
    Description NVARCHAR(MAX),
    ProjectTypeId INT FOREIGN KEY REFERENCES ProjectTypes(TypeId),
    OwnerId INT FOREIGN KEY REFERENCES Users(UserId),
    CreatedAt DATETIME DEFAULT GETDATE(),
    Status NVARCHAR(50) DEFAULT 'Planning'
);

CREATE TABLE Tasks (
    TaskId INT PRIMARY KEY IDENTITY(1,1),
    ProjectId INT FOREIGN KEY REFERENCES Projects(ProjectId),
    Title NVARCHAR(255) NOT NULL,
    Description NVARCHAR(MAX),
    Status NVARCHAR(50) DEFAULT 'To Do',
    Priority NVARCHAR(50) DEFAULT 'Medium',
    AssigneeId INT FOREIGN KEY REFERENCES Users(UserId),
    EstimatedHours DECIMAL(10,2),
    ActualHours DECIMAL(10,2),
    DueDate DATETIME,
    -- Software specific
    StoryPoints INT,
    Epic NVARCHAR(100),
    BugLabel BIT DEFAULT 0,
    -- General specific
    Phase NVARCHAR(100),
    Milestone BIT DEFAULT 0,
    CreatedAt DATETIME DEFAULT GETDATE()
);
