CREATE TABLE TimeLogs (
    LogId INT PRIMARY KEY IDENTITY(1,1),
    TaskId INT FOREIGN KEY REFERENCES Tasks(TaskId),
    UserId INT FOREIGN KEY REFERENCES Users(UserId),
    Hours DECIMAL(10,2) NOT NULL,
    Description NVARCHAR(MAX),
    LogDate DATETIME DEFAULT GETDATE(),
    Billable BIT DEFAULT 1
);

CREATE TABLE Financials (
    FinancialId INT PRIMARY KEY IDENTITY(1,1),
    ProjectId INT FOREIGN KEY REFERENCES Projects(ProjectId),
    Budget DECIMAL(18,2),
    HourlyRate DECIMAL(18,2),
    Currency NVARCHAR(10) DEFAULT 'USD'
);
