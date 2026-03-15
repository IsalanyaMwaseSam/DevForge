-- Consolidated Database Setup for DevForge PM
-- Run this script in SQL Server Management Studio (SSMS)

-- 1. Create the Database if it doesn't exist
IF NOT EXISTS (SELECT * FROM sys.databases WHERE name = 'DevForgePM')
BEGIN
    CREATE DATABASE DevForgePM;
END
GO

USE DevForgePM;
GO

-- 2. Create Users Table
IF NOT EXISTS (SELECT * FROM sys.objects WHERE object_id = OBJECT_ID(N'[dbo].[Users]') AND type in (N'U'))
BEGIN
    CREATE TABLE Users (
        UserId INT PRIMARY KEY IDENTITY(1,1),
        Email NVARCHAR(255) UNIQUE NOT NULL,
        Password NVARCHAR(MAX) NOT NULL,
        FullName NVARCHAR(255) NOT NULL,
        CreatedAt DATETIME DEFAULT GETDATE(),
        LastLogin DATETIME
    );
END
GO

-- 3. Create ProjectTypes Table
IF NOT EXISTS (SELECT * FROM sys.objects WHERE object_id = OBJECT_ID(N'[dbo].[ProjectTypes]') AND type in (N'U'))
BEGIN
    CREATE TABLE ProjectTypes (
        TypeId INT PRIMARY KEY IDENTITY(1,1),
        TypeName NVARCHAR(50) NOT NULL -- 'Software Development', 'General Business'
    );

    INSERT INTO ProjectTypes (TypeName) VALUES ('Software Development'), ('General Business');
END
GO

-- 4. Create Projects Table
IF NOT EXISTS (SELECT * FROM sys.objects WHERE object_id = OBJECT_ID(N'[dbo].[Projects]') AND type in (N'U'))
BEGIN
    CREATE TABLE Projects (
        ProjectId INT PRIMARY KEY IDENTITY(1,1),
        Name NVARCHAR(255) NOT NULL,
        Description NVARCHAR(MAX),
        ProjectTypeId INT FOREIGN KEY REFERENCES ProjectTypes(TypeId),
        OwnerId INT FOREIGN KEY REFERENCES Users(UserId),
        CreatedAt DATETIME DEFAULT GETDATE(),
        Status NVARCHAR(50) DEFAULT 'Planning'
    );
END
GO

-- 5. Create Tasks Table
IF NOT EXISTS (SELECT * FROM sys.objects WHERE object_id = OBJECT_ID(N'[dbo].[Tasks]') AND type in (N'U'))
BEGIN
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
END
GO

-- 6. Create TimeLogs Table
IF NOT EXISTS (SELECT * FROM sys.objects WHERE object_id = OBJECT_ID(N'[dbo].[TimeLogs]') AND type in (N'U'))
BEGIN
    CREATE TABLE TimeLogs (
        LogId INT PRIMARY KEY IDENTITY(1,1),
        TaskId INT FOREIGN KEY REFERENCES Tasks(TaskId),
        UserId INT FOREIGN KEY REFERENCES Users(UserId),
        Hours DECIMAL(10,2) NOT NULL,
        Description NVARCHAR(MAX),
        LogDate DATETIME DEFAULT GETDATE(),
        Billable BIT DEFAULT 1
    );
END
GO

-- 7. Create Financials Table
IF NOT EXISTS (SELECT * FROM sys.objects WHERE object_id = OBJECT_ID(N'[dbo].[Financials]') AND type in (N'U'))
BEGIN
    CREATE TABLE Financials (
        FinancialId INT PRIMARY KEY IDENTITY(1,1),
        ProjectId INT FOREIGN KEY REFERENCES Projects(ProjectId),
        Budget DECIMAL(18,2),
        HourlyRate DECIMAL(18,2),
        Currency NVARCHAR(10) DEFAULT 'USD'
    );
END
GO

-- 8. Create Tickets Table
IF NOT EXISTS (SELECT * FROM sys.objects WHERE object_id = OBJECT_ID(N'[dbo].[Tickets]') AND type in (N'U'))
BEGIN
    CREATE TABLE Tickets (
        TicketId INT PRIMARY KEY IDENTITY(1,1),
        ProjectId INT FOREIGN KEY REFERENCES Projects(ProjectId),
        CreatorId INT FOREIGN KEY REFERENCES Users(UserId),
        Title NVARCHAR(255) NOT NULL,
        Description NVARCHAR(MAX),
        Status NVARCHAR(50) DEFAULT 'Open',
        Priority NVARCHAR(50) DEFAULT 'Medium',
        CreatedAt DATETIME DEFAULT GETDATE()
    );
END
GO

-- 9. Create Files Table
IF NOT EXISTS (SELECT * FROM sys.objects WHERE object_id = OBJECT_ID(N'[dbo].[Files]') AND type in (N'U'))
BEGIN
    CREATE TABLE Files (
        FileId INT PRIMARY KEY IDENTITY(1,1),
        ProjectId INT FOREIGN KEY REFERENCES Projects(ProjectId),
        TaskId INT FOREIGN KEY REFERENCES Tasks(TaskId),
        FileName NVARCHAR(255) NOT NULL,
        FilePath NVARCHAR(MAX) NOT NULL,
        FileType NVARCHAR(50),
        UploadedBy INT FOREIGN KEY REFERENCES Users(UserId),
        UploadedAt DATETIME DEFAULT GETDATE()
    );
END
GO

-- 10. Create Requirements Table
IF NOT EXISTS (SELECT * FROM sys.objects WHERE object_id = OBJECT_ID(N'[dbo].[Requirements]') AND type in (N'U'))
BEGIN
    CREATE TABLE Requirements (
        ReqId INT PRIMARY KEY IDENTITY(1,1),
        ProjectId INT FOREIGN KEY REFERENCES Projects(ProjectId),
        Title NVARCHAR(255) NOT NULL,
        Content NVARCHAR(MAX),
        Status NVARCHAR(50) DEFAULT 'Draft', -- Draft, Approved, Rejected
        Priority NVARCHAR(50) DEFAULT 'Medium',
        CreatedAt DATETIME DEFAULT GETDATE()
    );
END
GO

-- 11. Create Sprints Table
IF NOT EXISTS (SELECT * FROM sys.objects WHERE object_id = OBJECT_ID(N'[dbo].[Sprints]') AND type in (N'U'))
BEGIN
    CREATE TABLE Sprints (
        SprintId INT PRIMARY KEY IDENTITY(1,1),
        ProjectId INT FOREIGN KEY REFERENCES Projects(ProjectId),
        Name NVARCHAR(255) NOT NULL,
        StartDate DATETIME,
        EndDate DATETIME,
        Goal NVARCHAR(MAX),
        Status NVARCHAR(50) DEFAULT 'Planned' -- Planned, Active, Completed
    );
END
GO

-- 12. Create RepoIntegrations Table
IF NOT EXISTS (SELECT * FROM sys.objects WHERE object_id = OBJECT_ID(N'[dbo].[RepoIntegrations]') AND type in (N'U'))
BEGIN
    CREATE TABLE RepoIntegrations (
        RepoId INT PRIMARY KEY IDENTITY(1,1),
        ProjectId INT FOREIGN KEY REFERENCES Projects(ProjectId),
        Platform NVARCHAR(50) NOT NULL, -- 'GitHub', 'GitLab'
        RepoUrl NVARCHAR(MAX) NOT NULL,
        WebhookSecret NVARCHAR(255),
        CreatedAt DATETIME DEFAULT GETDATE()
    );
END
GO

-- 13. Create DevActivity Table
IF NOT EXISTS (SELECT * FROM sys.objects WHERE object_id = OBJECT_ID(N'[dbo].[DevActivity]') AND type in (N'U'))
BEGIN
    CREATE TABLE DevActivity (
        ActivityId INT PRIMARY KEY IDENTITY(1,1),
        TaskId INT FOREIGN KEY REFERENCES Tasks(TaskId),
        Type NVARCHAR(50) NOT NULL, -- 'Commit', 'PR'
        Reference NVARCHAR(255), -- Commit Hash or PR Link
        Author NVARCHAR(255),
        Message NVARCHAR(MAX),
        Timestamp DATETIME DEFAULT GETDATE()
    );
END
GO

-- 14. Create Invoices Table
IF NOT EXISTS (SELECT * FROM sys.objects WHERE object_id = OBJECT_ID(N'[dbo].[Invoices]') AND type in (N'U'))
BEGIN
    CREATE TABLE Invoices (
        InvoiceId INT PRIMARY KEY IDENTITY(1,1),
        ProjectId INT FOREIGN KEY REFERENCES Projects(ProjectId),
        Amount DECIMAL(18,2) NOT NULL,
        DueDate DATETIME,
        Status NVARCHAR(50) DEFAULT 'Draft', -- Draft, Sent, Paid
        MilestoneDescription NVARCHAR(MAX),
        CreatedAt DATETIME DEFAULT GETDATE()
    );
END
GO

-- 15. Update Tasks Table for Sprints
IF NOT EXISTS (SELECT * FROM sys.columns WHERE object_id = OBJECT_ID(N'[dbo].[Tasks]') AND name = 'SprintId')
BEGIN
    ALTER TABLE Tasks ADD SprintId INT FOREIGN KEY REFERENCES Sprints(SprintId);
END
GO
