## Keys and ER model
A **key** is an attribute or set of attributes used to identify rows and establish relationships between tables. Keys help maintain data integrity and make it possible to retrieve related information efficiently.

- **Super key:** Any attribute set that uniquely identifies a row. It may contain unnecessary attributes.
- **Candidate key:** A minimal super key. No attribute can be removed without losing uniqueness.
- **Primary key:** The candidate key selected as the main identifier. It must be unique and cannot be NULL.
- **Alternate key:** A candidate key that was not selected as the primary key.
- **Foreign key:** An attribute or set of attributes that references a candidate or primary key in another table, or sometimes the same table. It enforces referential integrity.
- **Composite key:** A key consisting of more than one attribute.

The **Entity-Relationship (ER) model** is used during database design. An entity represents a real-world object or concept, such as Student or Course. An attribute describes an entity, such as student name or course code. A relationship describes how entities are associated. Cardinality indicates whether a relationship is one-to-one, one-to-many, or many-to-many.

Many-to-many needs a junction table: `Student -< Enrolment >- Course`. The junction table stores foreign keys to both related tables and may also store relationship-specific attributes such as enrollment date or grade. This avoids storing multiple course values in one student row.

## Normalization
**Normalization** is the process of organizing relational tables to reduce unnecessary duplication and avoid data anomalies. Poorly designed tables can cause:
- **Insertion anomaly:** A fact cannot be added without adding unrelated information.
- **Update anomaly:** The same fact must be changed in multiple rows, and some copies may be missed.
- **Deletion anomaly:** Removing one row unintentionally removes another useful fact.

|Form|Rule|
|-|-|
|1NF|Atomic values|
|2NF|No partial dependency on part of a candidate key|
|3NF|No transitive dependency of non-key attributes|
|BCNF|Every determinant is a super key|

- **First Normal Form (1NF):** Each cell contains a single value from its domain, and repeating groups or arrays are not stored as multiple values in one column.
- **Second Normal Form (2NF):** The table is in 1NF and every non-prime attribute depends on the whole candidate key, not just part of a composite candidate key.
- **Third Normal Form (3NF):** The table is in 2NF and non-key attributes do not depend transitively on a candidate key. Formally, for every non-trivial dependency X → A, X is a super key or A is a prime attribute.
- **Boyce-Codd Normal Form (BCNF):** For every non-trivial functional dependency X → Y, X must be a super key. BCNF is stricter than 3NF.

**Example:** `(roll, course, student_name)` breaks 2NF since name depends only on roll. Split into Student and Enrolment. The Student table stores student details once, while Enrolment stores which student takes which course. This prevents a student's name from being repeated for every course.

Normalization improves consistency, but excessive normalization can require many joins. Some systems deliberately denormalize selected data for read performance after considering the consistency trade-offs.

## Transactions and ACID
A **transaction** is a logical unit of database work. It may contain several statements, but the database treats them as one unit that either commits or is rolled back. A bank transfer is a common example: money is deducted from one account and added to another. Both operations should succeed together.

The ACID properties describe reliable transaction behaviour:
- **Atomicity:** All operations in the transaction happen, or none of them do. If a step fails, the database rolls back the transaction.
- **Consistency:** A committed transaction takes the database from one valid state to another while respecting constraints and rules.
- **Isolation:** Concurrent transactions should not interfere in ways that produce invalid results. The isolation level determines which effects can be observed.
- **Durability:** Once a transaction commits, its changes survive failures, using mechanisms such as write-ahead logs and stable storage.

|Isolation level|Dirty read|Non-repeatable|Phantom|
|-|-|-|-|
|Read uncommitted|Yes|Yes|Yes|
|Read committed|No|Yes|Yes|
|Repeatable read|No|No|Yes|
|Serializable|No|No|No|

- **Dirty read:** A transaction reads data written by another transaction that has not committed.
- **Non-repeatable read:** The same row is read twice and returns different committed values because another transaction updated it.
- **Phantom read:** Repeating a range query returns a different set of rows because another transaction inserted or deleted rows matching the condition.

This is the SQL standard; real databases may be stricter. Implementations differ in how they provide isolation, and some use snapshot isolation or multiversion concurrency control. Higher isolation generally provides stronger guarantees but may reduce concurrency or increase waiting and retry costs.

## Concurrency control
**Concurrency control** ensures that simultaneous transactions preserve database correctness. Without it, concurrent operations can cause lost updates, dirty reads, inconsistent analysis, or other anomalies. A schedule is **serializable** if its result is equivalent to some serial order of the transactions.

- **Two-phase locking (2PL):** A transaction first acquires locks during a growing phase and then releases locks during a shrinking phase. It ensures conflict serializability, but basic 2PL can lead to deadlocks.
- **Shared locks:** Multiple transactions can hold shared locks on the same data for reading, provided no incompatible write lock exists.
- **Exclusive locks:** An exclusive lock is required for writing and prevents other conflicting reads or writes, depending on the database's locking rules.
- **Strict 2PL:** Holds write locks until commit or rollback, helping avoid cascading rollbacks and making recovery easier.
- **MVCC:** Multiversion concurrency control keeps multiple versions of rows. Readers can often access a consistent snapshot while writers create newer versions, reducing reader-writer blocking.

A **lost update** occurs when two transactions read the same value and both write a new value based on that old value, causing one update to overwrite the other. Locks, optimistic concurrency checks, or atomic update statements can prevent it. Deadlocks may still occur when transactions acquire locks in conflicting orders; databases usually detect them and abort one transaction so the other can continue.

## Indexing
An **index** is an auxiliary data structure that helps the database find rows without scanning every row in a table. It can speed up searches, joins, sorting and some grouping operations, but it consumes storage and adds work to inserts, updates and deletes.

A **B+ tree** is a balanced tree commonly used for database indexes. Internal nodes guide the search, while leaf nodes contain key entries and pointers to rows or data pages. Leaf nodes are commonly linked, making range scans efficient. Because the tree stays balanced, searches and updates take logarithmic time in the number of indexed entries.

A hash index uses a hash function to map keys to buckets. It is often suitable for equality searches, but it generally does not support ordered range scans efficiently.

```
          [30]
      [10|20]  [40|50]  -> linked leaves
```

- **Clustered index:** Determines or closely corresponds to the physical organization of table rows. A table can generally have only one clustered organization.
- **Non-clustered index:** A separate structure containing indexed values and row locators. A table can have multiple non-clustered indexes.
- **Composite index:** Contains more than one column. Column order matters; an index on `(a,b)` is generally most useful for queries that filter or sort beginning with `a`.
- **Unique index:** Prevents duplicate indexed key values, subject to database-specific NULL rules.

Indexes speed reads but cost space and slow writes. They should be created based on actual query patterns, not on every column. The query optimizer decides whether an index is useful for a particular query.

## DBMS architecture and data independence
A **DBMS** is software that allows users and applications to define, store, retrieve and manage data. Compared with plain file storage, a DBMS provides structured querying, concurrency control, security, integrity constraints, backup and recovery, and controlled data sharing.

The three-schema architecture separates user views from the logical database design and physical storage:

```
External (user views)
      |   logical independence
Conceptual (tables, relationships)
      |   physical independence
Internal (storage, indexes)
```

- **External level:** Describes the views needed by different users or applications. A user may see only selected columns or rows.
- **Conceptual level:** Describes the overall logical structure, including entities, relationships, constraints and tables.
- **Internal level:** Describes how data is physically stored, including files, indexes and access paths.

**Logical data independence** means the conceptual schema can change without requiring changes to external views or application programs, as far as possible. **Physical data independence** means storage details can change without changing the conceptual schema. Physical independence is generally easier to achieve.

**Schema** is the design or structure of the database; an **instance** is the actual data stored at one particular moment. The schema changes less frequently, while the instance changes whenever records are inserted, updated or deleted.

## Relational algebra and integrity
**Relational algebra** is a procedural query language that provides operations for manipulating relations (tables). It forms a theoretical foundation for relational query processing. Operations take one or more relations as input and produce a relation as output.

|Operator|Meaning|
|-|-|
|σ select|Filter rows|
|π project|Choose columns|
|⋈ join|Combine related rows|
|∪, −, ×|Union, difference, product|

- **Selection (σ):** Chooses rows satisfying a condition, similar to a `WHERE` clause.
- **Projection (π):** Chooses specified columns. In classical relational algebra, duplicate rows are eliminated.
- **Join (⋈):** Combines rows from relations based on a condition.
- **Union (∪):** Combines tuples from union-compatible relations.
- **Difference (−):** Returns tuples present in the first relation but not the second.
- **Cartesian product (×):** Combines every tuple of one relation with every tuple of another.

Integrity constraints keep data valid:
- **Entity integrity:** A primary key cannot be NULL because every row must be identifiable.
- **Referential integrity:** A foreign key must match a referenced key value, or be NULL when the relationship permits it.
- **Domain constraint:** Values must belong to the permitted data type or range.
- `UNIQUE` prevents duplicate values for the constrained column or column combination.
- `CHECK` enforces a condition, such as salary being greater than zero.
- `NOT NULL` requires a value to be present.

Constraints are valuable because they enforce rules in the database itself, even when data is inserted by different applications.

## Functional dependencies and finding keys
A **functional dependency** describes a relationship between attributes in a relation. `X -> Y` means equal X values force equal Y values. X is called the determinant, and Y is functionally dependent on X. For example, if each student ID identifies exactly one student name, then `student_id -> student_name`.

The **closure** of an attribute set X, written X+, is the set of all attributes that can be functionally determined from X using the given dependencies. To find it, start with X and repeatedly add attributes whose dependencies have determinants already contained in the current set. If X+ contains every attribute of the relation, X is a super key. If no attribute can be removed while preserving that property, X is a candidate key.

**Example:** `R(A,B,C,D)` with `A->B`, `B->C`. The closure `A+ = {A,B,C}`; `(AD)+` gives all columns, so **AD** is the candidate key. AD is minimal because A alone does not determine D, and D alone does not determine the other attributes.

- A **lossless decomposition** allows the original relation to be reconstructed by joining the decomposed relations without introducing spurious tuples or losing information.
- A decomposition is **dependency preserving** if the original functional dependencies can be enforced on the decomposed relations without needing to join them.
- 3NF can always preserve dependencies under the standard synthesis approach; BCNF sometimes cannot.

Functional dependencies are also used to reason about normalization. A candidate key must determine every attribute, and a prime attribute is an attribute that belongs to at least one candidate key.

## Recovery and logging
Database recovery restores the database to a consistent state after a transaction failure, system crash or storage problem. Recovery mechanisms use logs and sometimes checkpoints to determine which changes should be undone or redone.

**Write-ahead logging (WAL)** follows the rule that the log record describing a change must reach stable storage before the corresponding modified data page is written. This ensures that the database has enough information to recover if a crash occurs before the data page is safely stored.

- **Undo** reverses changes made by transactions that did not commit.
- **Redo** reapplies changes from committed transactions that may not yet have reached the data files.
- A **checkpoint** records a known recovery position and may flush relevant information, reducing how much of the log needs to be examined after a crash.
- A **deadlock** can be detected with a wait-for graph: an edge from transaction T1 to T2 means T1 is waiting for a resource held by T2. A cycle indicates deadlock in the usual single-instance resource model. The DBMS chooses a victim and rolls it back.

A transaction log may store transaction start, update, commit and abort records. Exact recovery algorithms vary across database systems. Backups remain necessary because logs alone may not protect against every form of data loss or corruption.

## Scaling: replication, sharding and CAP
As applications grow, a single database server may become a bottleneck for storage, read traffic, write traffic or availability. Scaling techniques distribute data or workload across multiple machines, but they introduce additional complexity.

|Technique|Idea|Trade-off|
|-|-|-|
|Replication|Copies of data|Replica lag|
|Partitioning|Split a large table|Poor key gives little benefit|
|Sharding|Split across servers|Hard cross-shard joins|

- **Replication:** Maintains copies of data on multiple nodes. It can improve read scalability and availability. Asynchronous replicas may lag behind the primary, so a recent write may not immediately appear on every replica.
- **Partitioning:** Divides a large table into smaller logical or physical parts, often by range, list or hash. Good partitioning can improve maintenance and query performance when queries target relevant partitions.
- **Sharding:** Distributes partitions across separate database servers. It can increase storage and write capacity, but choosing a shard key is important. A poor key can create hotspots or require expensive cross-shard operations.

**CAP:** during a network partition, a distributed system must give up either consistency or availability. Consistency here means that reads see the latest successful write (as defined by the model), while availability means every request to a non-failing node receives a response. CAP is specifically about behaviour during a network partition; it does not mean a system can simply choose any two properties at all times.

**SQL vs NoSQL:** relational databases suit structured data, joins, constraints and transactions. Document databases suit flexible records and nested data; key-value stores suit simple lookups by key. NoSQL is not automatically faster or more scalable—selection depends on data shape, access patterns, consistency requirements and operational needs.
