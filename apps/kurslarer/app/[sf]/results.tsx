import { Suspense } from "react";
import Link from "next/link";
import { Button } from "@digdir/designsystemet-react";
import { getOrganizationsWithTeacherCount } from "@kursinfo/db";

import { formatNumber } from "@/lib/format-number";
import type { ParsedSearch } from "@/lib/search-params";
import { searchTeachers } from "@/lib/teachers";
import { TeacherItem } from "@/components/teacher-item";

export async function Results({
  sf,
  search,
}: {
  sf: string;
  search: ParsedSearch;
}) {
  if (!search.query && !search.county.length && !search.organization.length) {
    return (
      <>
        <p>Søk, velg fylke eller organisasjon.</p>
        <Suspense>
          <CachedIndex sf={sf} />
        </Suspense>
      </>
    );
  }

  return (
    <Suspense
      key={[search.query, search.county, search.organization].flat().join("::")}
      fallback={<p>Søker ...</p>}
    >
      <CachedResults sf={sf} search={search} />
    </Suspense>
  );
}

async function CachedIndex({ sf }: { sf: string }) {
  "use cache";
  const orgs = await getOrganizationsWithTeacherCount(sf);

  if (!orgs.length) return null;

  return (
    <ul className="space-y-2 mt-10 grid grid-cols-1 w-fit -ml-4">
      {orgs.map((item) => (
        <li key={item.organization}>
          <Button variant="tertiary" asChild className="w-full justify-start">
            <Link href={{ query: { org: item.organization } }}>
              {item.organization} ({formatNumber(item.teacherCount)})
            </Link>
          </Button>
        </li>
      ))}
    </ul>
  );
}

async function CachedResults({
  sf,
  search,
}: {
  sf: string;
  search: ParsedSearch;
}) {
  "use cache";
  const teachers = await searchTeachers(sf, search);

  if (!teachers.length)
    return (
      <div className="space-y-6">
        <p>Fant ingen kurslærere.</p>
      </div>
    );

  return (
    <div className="space-y-6">
      <p>
        Viser {teachers.length.toLocaleString("nb-NO")} kurslærer
        {teachers.length > 1 && "e"}.
      </p>
      <div className="space-y-4">
        {teachers.map((teacher) => (
          <TeacherItem key={teacher.id} data={teacher} />
        ))}
      </div>
    </div>
  );
}
