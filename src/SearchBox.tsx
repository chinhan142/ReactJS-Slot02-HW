import React from "react";

export default function SearchBox({
  query,
  handleSearch,
}: {
  query: string;
  handleSearch: any;
}) {
  return (
    <>
      <input
        type="text"
        placeholder="Tìm kiếm khoá học"
        value={query}
        onChange={handleSearch}
      />
    </>
  );
}
