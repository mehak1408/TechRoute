## Commands and clause order
SQL (Structured Query Language) is used to define, query and modify data in relational databases. SQL statements are commonly grouped by purpose:

- **DDL (Data Definition Language):** Defines or changes database structures, such as tables and indexes. Common commands include `CREATE`, `ALTER`, `DROP` and `TRUNCATE`.
- **DML (Data Manipulation Language):** Reads or changes table data. Common commands include `SELECT`, `INSERT`, `UPDATE` and `DELETE`. Some classifications treat `SELECT` separately as DQL.
- **DCL (Data Control Language):** Controls permissions through commands such as `GRANT` and `REVOKE`.
- **TCL (Transaction Control Language):** Manages transactions through commands such as `COMMIT`, `ROLLBACK` and `SAVEPOINT`.

Logical order: `FROM > WHERE > GROUP BY > HAVING > SELECT > ORDER BY > LIMIT`. This is the conceptual order used to understand query processing, not necessarily the exact physical execution order chosen by the database optimizer. `WHERE` filters rows before grouping; `HAVING` filters groups after aggregation. `ORDER BY` sorts the final result, and `LIMIT` restricts the number of returned rows in systems that support it.

A basic query:

```sql
SELECT dept, AVG(salary) AS avg_salary
FROM emp
WHERE active = 1
GROUP BY dept
HAVING AVG(salary) > 50000
ORDER BY avg_salary DESC;
```

The database may optimize the query by choosing indexes, join orders and execution strategies while preserving the query's required result.

## Joins
A **JOIN** combines rows from two or more tables using a related column or a join condition. Joins are essential when normalized data is stored across related tables.

|Join|Returns|
|-|-|
|INNER|Matches only|
|LEFT / RIGHT|All of one side, NULLs where unmatched|
|FULL|All of both|
|CROSS|Every combination|

- **INNER JOIN:** Returns only rows that satisfy the join condition in both tables.
- **LEFT JOIN:** Returns every row from the left table and matching rows from the right table. If there is no match, right-side columns contain NULL.
- **RIGHT JOIN:** The reverse of a left join: all rows from the right table are returned.
- **FULL OUTER JOIN:** Returns matched rows plus unmatched rows from both sides, with NULLs for missing columns. Support varies by database.
- **CROSS JOIN:** Returns the Cartesian product, pairing every row from one table with every row from the other.
- **SELF JOIN:** Joins a table to itself, often to represent relationships such as employee and manager.

```sql
-- customers with no orders
SELECT c.name FROM customers c
LEFT JOIN orders o ON o.customer_id = c.id
WHERE o.id IS NULL;
```

This query is an example of an anti-join pattern: it finds customers for whom no matching order exists. A similar result can be expressed using `NOT EXISTS`. Be careful when moving conditions between `ON` and `WHERE` with an outer join, because a `WHERE` condition on the nullable side can remove unmatched rows and effectively change the result.

## Aggregation and NULL
Aggregate functions summarize multiple rows into a single value or one value per group. Common aggregate functions include `COUNT`, `SUM`, `AVG`, `MIN` and `MAX`. `GROUP BY` forms groups based on one or more columns, and aggregate functions calculate a result for each group.

```sql
SELECT dept, COUNT(*), AVG(salary) FROM emp
GROUP BY dept HAVING COUNT(*) > 5;
```

- `COUNT(col)` skips NULLs; `COUNT(*)` doesn't. `COUNT(*)` counts rows, while `COUNT(col)` counts rows where that expression is not NULL.
- `SUM`, `AVG`, `MIN` and `MAX` generally ignore NULL values. If all values in a group are NULL, many aggregate functions return NULL.
- Test with `IS NULL`, never `= NULL`. NULL represents an unknown or missing value, so ordinary equality comparisons with NULL do not evaluate to true.
- `COALESCE(value, fallback)` returns the first non-NULL expression and is often used to provide a default.
- `HAVING` filters groups after aggregation; `WHERE` filters individual rows before grouping.

SQL uses three-valued logic: a condition can be TRUE, FALSE or UNKNOWN. A row is retained by `WHERE` only when the condition is TRUE. This is why comparisons involving NULL need `IS NULL` or `IS NOT NULL`.

## Subqueries and window functions
A **subquery** is a query nested inside another SQL statement. It can appear in a `WHERE`, `FROM` or `SELECT` clause, depending on the database. A scalar subquery returns one value; a multi-row subquery can be used with operators such as `IN` or `EXISTS`. A correlated subquery refers to columns from the outer query and may be evaluated in relation to each outer row.

Second highest distinct salary:
```sql
SELECT MAX(salary) FROM emp WHERE salary < (SELECT MAX(salary) FROM emp);
```

A **window function** performs a calculation across a related set of rows while keeping the individual rows in the result. `OVER()` defines the window; `PARTITION BY` divides rows into groups, and `ORDER BY` defines ordering within each group. Unlike `GROUP BY`, a window function does not collapse all rows in a group into one output row.

Top earner per department, ties included:
```sql
SELECT * FROM (SELECT e.*, DENSE_RANK() OVER
 (PARTITION BY dept ORDER BY salary DESC) AS r FROM emp e) t WHERE r = 1;
```

For scores 90, 90, 80: `ROW_NUMBER` 1,2,3; `RANK` 1,1,3; `DENSE_RANK` 1,1,2. `ROW_NUMBER` assigns a unique sequential number even to ties; `RANK` leaves gaps after tied rows; `DENSE_RANK` does not leave gaps. Add a deterministic tie-breaker to `ORDER BY` when a stable row order is required.

Other useful window functions include `LAG` and `LEAD` for accessing previous or next rows, and `SUM(...) OVER(...)` for running totals. Window functions are commonly used for ranking, top-N-per-group queries, moving averages and comparisons with previous records.

## DELETE, TRUNCATE and views
`DELETE`, `TRUNCATE` and `DROP` have different purposes:

|DELETE|TRUNCATE|DROP|
|-|-|-|
|Chosen rows|All rows|Table itself|

- **DELETE:** Removes selected rows when used with a `WHERE` condition. Without `WHERE`, it removes all rows. It is a DML operation in many database systems and may fire row-level delete triggers.
- **TRUNCATE:** Removes all rows from a table, commonly with less row-by-row logging than DELETE. It generally does not accept a `WHERE` clause. Its transaction and identity-reset behaviour varies by database.
- **DROP:** Removes the table definition and its data. After a table is dropped, it no longer exists as a table object.

Rollback behaviour of TRUNCATE and DROP differs by database. A **view** is a saved query; `UNION` removes duplicates, `UNION ALL` keeps them. A normal view usually stores the query definition rather than a separate copy of the result, although materialized views store results and need refreshing.

`UNION` requires compatible columns and combines results while eliminating duplicate rows. `UNION ALL` keeps duplicates and is generally less expensive because it does not need duplicate elimination. Use a view to simplify repeated queries, expose a controlled subset of data, or provide a stable interface over underlying tables.

## Constraints and table design
**Constraints** enforce rules on table data so invalid values are rejected by the database. Common constraints include `PRIMARY KEY`, `FOREIGN KEY`, `UNIQUE`, `NOT NULL`, `CHECK` and `DEFAULT`.

```sql
CREATE TABLE emp (
  id INT PRIMARY KEY,
  email VARCHAR(100) UNIQUE NOT NULL,
  salary INT CHECK (salary > 0),
  dept_id INT REFERENCES dept(id)
);
```

- A **PRIMARY KEY** uniquely identifies each row and does not allow NULL values.
- A **FOREIGN KEY** ensures that a referenced value exists in the parent table, subject to the configured referential actions.
- **UNIQUE** prevents duplicate values in the constrained column or column combination.
- **NOT NULL** requires a value to be supplied.
- **CHECK** validates a condition, such as salary being positive.
- **DEFAULT** supplies a value when an insert omits the column.

`CHAR` is fixed length; `VARCHAR` is variable. Use `DECIMAL` for money. Fixed-length `CHAR` can be useful for values that always have a predictable length, while `VARCHAR` is generally more suitable for variable-length text. `DECIMAL` stores exact decimal values within its defined precision and scale, which is important for financial calculations; floating-point types can introduce rounding representation errors.

Good table design uses appropriate data types, keys, constraints and relationships. Avoid storing multiple unrelated values in one column. Normalize tables to reduce duplication, then add indexes based on query needs. Consider whether a column should allow NULL and what should happen when a referenced parent row is updated or deleted.

## Self joins, EXISTS and CTEs
A **self join** joins a table to itself. It is useful when rows in a table refer to other rows in the same table, such as employees referring to their managers through `manager_id`. Table aliases are required to distinguish the two logical roles.

```sql
-- employees earning more than their manager
SELECT e.name FROM emp e JOIN emp m ON e.manager_id = m.id
WHERE e.salary > m.salary;

WITH avgs AS (SELECT dept_id, AVG(salary) a FROM emp GROUP BY dept_id)
SELECT e.* FROM emp e JOIN avgs USING (dept_id) WHERE e.salary > a;
```

A **Common Table Expression (CTE)** is a named temporary result set defined with `WITH`. It can make complex queries easier to read by separating logic into steps. Recursive CTEs can be used for hierarchical data such as organization charts or category trees, where supported.

`EXISTS` checks for any matching row. `NOT IN` returns no rows if its list contains a NULL, so prefer `NOT EXISTS`. `EXISTS` is often used when the query only needs to know whether a related record exists, rather than retrieving values from that record. Query optimizers can often transform EXISTS and joins into efficient plans, so inspect the execution plan for performance-sensitive queries.

When using `NOT EXISTS`, correlate the subquery to the outer row. For example, a customer can be selected if no order exists with that customer's ID. Be aware that `NOT IN` and `NOT EXISTS` can behave differently in the presence of NULL values.

## Duplicates and Nth highest
Duplicate records can be identified by grouping rows on the columns that should be unique and using `HAVING COUNT(*) > 1`. Whether two rows are considered duplicates depends on the business rule: duplicate email addresses may be invalid, while two orders with the same product can be legitimate.

```sql
SELECT email, COUNT(*) FROM users GROUP BY email HAVING COUNT(*) > 1;

-- third highest distinct salary
SELECT DISTINCT salary FROM (
  SELECT salary, DENSE_RANK() OVER (ORDER BY salary DESC) r FROM emp
) t WHERE r = 3;
```

For the Nth highest **distinct** salary, `DENSE_RANK()` is useful because equal salaries receive the same rank and the next distinct salary gets the next consecutive rank. `ROW_NUMBER()` instead ranks individual rows, so tied salaries may receive different numbers. `RANK()` leaves gaps after ties.

To remove duplicates safely, first identify which row should be retained and confirm the relevant business key. A common approach is to assign row numbers within each duplicate group and delete rows with a number greater than one, but the exact deletion syntax differs by database. Always test the selection query and take appropriate backups before deleting data.

## Procedures, functions and triggers
Stored procedures, functions and triggers are database-programming features used to encapsulate logic close to the data. Their syntax and capabilities vary between database products.

|Procedure|Function|
|-|-|
|Invoked with `CALL` or `EXEC`|Used inside expressions|
|May return nothing or several outputs|Returns a value or table|

A **stored procedure** is a named program stored in the database. It can perform multiple statements, apply business rules, and may return result sets or output parameters depending on the DBMS. Procedures are typically invoked explicitly by an application or user.

A **function** returns a value (or, in some systems, a table) and may be used within expressions or queries subject to database-specific restrictions. Functions are useful for reusable calculations and transformations.

A **trigger** runs automatically on events such as insert or update. Useful for audits, but it hides logic. Details vary by database. Triggers can also respond to deletes and, in some databases, DDL events. They are useful for enforcing certain database-level behaviours, but excessive trigger logic can make application behaviour difficult to understand and debug.

Know the difference between row-level triggers, which execute for each affected row, and statement-level triggers, which execute once for a statement where supported. Be careful with recursive triggers and performance when a statement affects many rows.

## Query performance and injection safety
Query performance depends on table size, indexes, query structure, data distribution, statistics, hardware and the database optimizer. A query that is fast on a small development dataset may become slow at production scale.

- Inspect plans with `EXPLAIN`. It shows how the database intends to execute a query, including scans, joins and index usage. Some systems provide an `EXPLAIN ANALYZE` option that actually executes the query and reports runtime information.
- Avoid functions on indexed columns in `WHERE`; a composite index `(a,b)` mainly helps filters starting with `a`. Applying a function to an indexed column may prevent a normal index lookup unless a matching expression or functional index exists.
- Select only needed columns and watch for **N+1 queries**. The N+1 problem occurs when an application runs one query to fetch a list and then one additional query for each item. Joins, batching or eager loading can reduce this overhead.
- Prevent **SQL injection** with parameters: `WHERE email = ?`. Parameterized queries keep user input separate from SQL syntax. Never build SQL by concatenating untrusted input into a query string.

Other practical improvements include creating indexes for common filters and joins, avoiding unnecessary sorting, limiting returned rows when appropriate, keeping statistics current and checking whether a query returns far more data than the application needs. Indexes should be measured because every additional index adds storage and write-maintenance cost.

For security, use a database account with only the permissions the application needs, validate input at the application boundary, and avoid exposing detailed database errors to end users. Parameterization is the primary defence against SQL injection; escaping input manually is error-prone.
