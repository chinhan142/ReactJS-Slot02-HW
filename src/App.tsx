import React from "react";
import { useSearchParams } from "react-router-dom";
import SearchBox from "./SearchBox";

export default function App() {
  const [searchParams, setSearchParams] = useSearchParams();
  // Named key for the search param
  const query = searchParams.get("query") || "";

  function handleSearch(event: React.ChangeEvent<HTMLInputElement>) {
    const value = event.target.value;
    const newParams = new URLSearchParams(searchParams);

    if (value) {
      newParams.set("query", value);
    } else {
      newParams.delete("query");
    }

    setSearchParams(newParams);
  }

  const courseList = [
    { id: 1, title: "ReactJS cơ bản" },
    { id: 2, title: "TypeScript nâng cao" },
    { id: 3, title: "Next.js App Router" },
    { id: 4, title: "Node.js & Express" },
  ];

  const filterCourseList = courseList.filter((course) =>
    course.title.toLowerCase().includes(query.toLowerCase()),
  );

  return (
    <>
      <SearchBox query={query} handleSearch={handleSearch} />

      <h3>Danh sách khóa học</h3>
      {filterCourseList.map((course) => (
        <li key={course.id}>{course.title}</li>
      ))}
    </>
  );
}
