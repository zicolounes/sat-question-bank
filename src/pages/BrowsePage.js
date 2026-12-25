import React from 'react';
import { Link, Navigate, useSearchParams } from 'react-router-dom';
import clsx from 'clsx';
import { QuestionCard } from '../components/QuestionCard';
import { Button, buttonClass } from '../components/ui/Button';
import { Field } from '../components/ui/Field';
import { Input } from '../components/ui/Input';
import { MultiSelectPills } from '../components/ui/MultiSelectPills';
import { Select } from '../components/ui/Select';
import { LoadError } from '../components/ui/LoadError';
import { PageIntro } from '../components/PageBand';
import {
  DIFFICULTIES,
  SAT_TAXONOMY,
  getSkillsForSubjectDomain,
} from '../constants/satTaxonomy';
import { useIsAdmin } from '../context/AdminContext';
import { useQuestions } from '../context/QuestionsContext';
import { filterQuestions, uniq } from '../lib/filtering';

function getDomainsBySubject(subject) {
  if (subject === 'Both') {
    return uniq([
      ...Object.keys(SAT_TAXONOMY.Math),
      ...Object.keys(SAT_TAXONOMY.English),
    ]);
  }
  if (!SAT_TAXONOMY[subject]) return [];
  return Object.keys(SAT_TAXONOMY[subject]);
}

function getSkillsBySubjectsAndDomains(subject, domains) {
  const pickedDomains = domains ?? [];
  if (!pickedDomains.length) return [];

  const subjects = subject === 'Both' ? ['Math', 'English'] : [subject];
  return uniq(
    subjects.flatMap((s) =>
      pickedDomains.flatMap((d) => getSkillsForSubjectDomain(s, d))
    )
  );
}

const PAGE_SIZE = 25;

export function BrowsePage({ canEdit }) {
  const isAdmin = useIsAdmin();
  const { questions, loading, error, deleteQuestion } = useQuestions();

  const [params] = useSearchParams();
  const highlightId = params.get('highlight');

  const [subject, setSubject] = React.useState('Both');
  const [domains, setDomains] = React.useState([]);
  const [skills, setSkills] = React.useState([]);
  const [difficulties, setDifficulties] = React.useState([]);
  const [keyword, setKeyword] = React.useState('');

  const domainOptions = React.useMemo(
    () => getDomainsBySubject(subject),
    [subject]
  );
  const skillOptions = React.useMemo(
    () => getSkillsBySubjectsAndDomains(subject, domains),
    [subject, domains]
  );

  React.useEffect(() => {
    setDomains((prev) => prev.filter((d) => domainOptions.includes(d)));
  }, [domainOptions]);

  React.useEffect(() => {
    setSkills((prev) => prev.filter((s) => skillOptions.includes(s)));
  }, [skillOptions]);

  const filtered = React.useMemo(
    () =>
      filterQuestions(questions, {
        subject,
        domains,
        skills,
        difficulties,
        keyword,
      }),
    [questions, subject, domains, skills, difficulties, keyword]
  );

  const [shown, setShown] = React.useState(PAGE_SIZE);
  React.useEffect(() => setShown(PAGE_SIZE), [filtered]);
  // The question just saved goes first, so it's never hidden behind "Show more".
  const ordered = React.useMemo(() => {
    const id = Number(highlightId);
    return highlightId
      ? [...filtered].sort((a, b) => Number(b.id === id) - Number(a.id === id))
      : filtered;
  }, [filtered, highlightId]);

  if (!isAdmin) {
    return <Navigate to="/" replace />;
  }

  if (error) return <LoadError title="We couldn't load the question bank" />;

  return (
    <div>
      <PageIntro
        title="Question bank"
        sub={loading ? 'Loading questions' : `${questions.length} questions. Students can't see this page.`}
        actions={
          <Link to="/add" className={buttonClass()}>
            Add a question
          </Link>
        }
      />
      <div className="mt-8 grid gap-x-12 gap-y-8 lg:grid-cols-12 lg:items-start">
        <aside aria-label="Filters" className="space-y-6 lg:col-span-4">
          <Field label="Search question text">
            <Input type="search" value={keyword} onChange={(e) => setKeyword(e.target.value)} />
          </Field>
          <Field label="Section">
            <Select value={subject} onChange={(e) => setSubject(e.target.value)}>
              <option value="Both">Both</option>
              <option value="Math">Math</option>
              <option value="English">Reading and Writing</option>
            </Select>
          </Field>
          <MultiSelectPills label="Topic" options={domainOptions} selected={domains} onChange={setDomains} />
          {domains.length ? (
            <MultiSelectPills label="Skill" options={skillOptions} selected={skills} onChange={setSkills} />
          ) : null}
          <MultiSelectPills label="Difficulty" options={DIFFICULTIES} selected={difficulties} onChange={setDifficulties} />
          <Button
            variant="secondary"
            onClick={() => {
              setDomains([]);
              setSkills([]);
              setDifficulties([]);
              setKeyword('');
              setSubject('Both');
            }}
          >
            Clear filters
          </Button>
        </aside>

        <section aria-label="Questions" className="lg:col-span-8">
          {loading ? (
            <div className="space-y-3" aria-hidden="true">
              {[0, 1, 2, 3].map((i) => (
                <div key={i} className="skeleton h-24 w-full" />
              ))}
            </div>
          ) : (
            <>
              <div role="status">
                <h2 className="text-xl">
                {filtered.length === 1 ? '1 question matches' : filtered.length ? `${filtered.length} questions match` : 'No questions match'}
              </h2>
              </div>
              {filtered.length ? null : <p className="mt-2 text-ink-muted">Clear a filter or change the search.</p>}
              <ul className="mt-4 divide-y divide-line border-y border-line">
                {ordered.slice(0, shown).map((q) => (
                  <li key={q.id} className={clsx(q.id === Number(highlightId) && 'bg-brand-tint px-4')}>
                    <QuestionCard
                      question={q}
                      onDelete={deleteQuestion}
                      defaultExpanded={q.id === Number(highlightId)}
                      canEdit={Boolean(canEdit && isAdmin)}
                    />
                  </li>
                ))}
              </ul>
              {filtered.length > shown ? (
                <Button variant="secondary" className="mt-6" onClick={() => setShown((n) => n + PAGE_SIZE)}>
                  Show {Math.min(PAGE_SIZE, filtered.length - shown)} more
                </Button>
              ) : null}
            </>
          )}
        </section>
      </div>
    </div>
  );
}
