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
