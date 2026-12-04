import { useState } from 'react';
import { Text, View } from 'react-native';

import { AdminRequest, Listing, Page, Report, Student, Suspension } from './api';
import { Button, Card, Choices, Field, Loading, Notice, styles } from './ui';
import { useRead, useWrite } from './use-request';

const reportStatuses = [
  { value: 'open', label: 'Open' },
  { value: 'resolved', label: 'Resolved' },
  { value: '', label: 'All' },
];
const listingStatuses = [
  { value: 'active', label: 'Active' },
  { value: 'removed', label: 'Removed' },
  { value: 'sold', label: 'Sold' },
  { value: 'withdrawn', label: 'Withdrawn' },
  { value: '', label: 'All' },
];

function PageControls<T>({ data, setPage }: { data: Page<T>; setPage: (page: number) => void }) {
  if (data.page === 1 && !data.has_more) return null;
  return (
    <View style={styles.row}>
      <Button label="Previous" secondary disabled={data.page === 1}
        onPress={() => setPage(data.page - 1)} />
      <Text style={styles.meta}>Page {data.page}</Text>
      <Button label="Next" secondary disabled={!data.has_more}
        onPress={() => setPage(data.page + 1)} />
    </View>
  );
}

function ActionForm({ label, presets, button, onSubmit, onCancel }: {
  label: string;
  presets: string[];
  button: string;
  onSubmit: (text: string) => Promise<void>;
  onCancel: () => void;
}) {
  const [value, setValue] = useState('');
  const { error, pending, submit } = useWrite();
  return (
    <View style={styles.stack}>
      <Choices items={presets.map((preset) => ({ value: preset, label: preset }))}
        value={value} onChange={setValue} disabled={pending} />
      <Field label={label} value={value} onChangeText={setValue} maxLength={1000}
        multiline editable={!pending} />
      {!!error && <Notice error text={error} />}
      <View style={styles.row}>
        <Button label={pending ? 'Saving…' : button} disabled={pending || !value.trim()}
          onPress={() => void submit(() => onSubmit(value.trim()))} />
        <Button label="Cancel" secondary disabled={pending} onPress={onCancel} />
      </View>
    </View>
  );
}

type PanelProps = { request: AdminRequest; announce: (message: string) => void };

export function ReportsPanel({ request, announce }: PanelProps) {
  const [status, setStatus] = useState('open');
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState<number>();
  const result = useRead<Page<Report>>(request, `reports/?status=${status}&page=${page}`);
  const data = result.data;

  return (
    <View style={styles.stack}>
      <Text accessibilityRole="header" style={styles.sectionTitle}>Reports</Text>
      <Choices items={reportStatuses} value={status} onChange={(value) => {
        setStatus(value);
        setPage(1);
        setSelected(undefined);
      }} />
      {result.loading && <Loading />}
      {!!result.error && <Notice error text={result.error} />}
      {result.error && <Button label="Retry" secondary onPress={result.reload} />}
      {data?.items.length === 0 && <Notice text="No reports in this view." />}
      {data?.items.map((report) => (
        <Card key={report.report_id} title={`Report #${report.report_id} · ${report.report_type}`}
          meta={`${report.status === 'open' ? 'Open' : 'Resolved'} · Filed by ${report.reporter_name} · ${new Date(report.report_date).toLocaleDateString()}`}>
          {report.subject_name && <Text style={styles.meta}>Profile · {report.subject_name} (#{report.subject_id})</Text>}
          {report.listing_title && <Text style={styles.meta}>Listing · {report.listing_title} (#{report.listing_id})</Text>}
          <Text style={styles.body}>{report.reason}</Text>
          {report.action_taken && (
            <View style={styles.fieldGroup}>
              <Text style={styles.label}>Action taken</Text>
              <Text style={styles.body}>{report.action_taken}</Text>
              {report.resolved_date && <Text style={styles.meta}>
                {report.resolved_by} · {new Date(report.resolved_date).toLocaleDateString()}
              </Text>}
            </View>
          )}
          {report.status === 'open' && (selected === report.report_id ? (
            <ActionForm label="Action taken" button="Resolve report"
              presets={['Listing removed', 'Account suspended', 'Logged for follow-up', 'No action required']}
              onCancel={() => setSelected(undefined)}
              onSubmit={async (action_taken) => {
                await request(`reports/${report.report_id}/resolve/`, { body: { action_taken } });
                setSelected(undefined);
                announce(`Report #${report.report_id} resolved.`);
                result.reload();
              }} />
          ) : (
            <Button label="Review and resolve" secondary onPress={() => setSelected(report.report_id)} />
          ))}
        </Card>
      ))}
      {data && <PageControls data={data} setPage={setPage} />}
    </View>
  );
}

function SearchForm({ label, placeholder, onSearch }: {
  label: string;
  placeholder: string;
  onSearch: (value: string) => void;
}) {
  const [value, setValue] = useState('');
  return (
    <View style={styles.stack}>
      <Field label={label} placeholder={placeholder} value={value} onChangeText={setValue}
        maxLength={160} returnKeyType="search" onSubmitEditing={() => onSearch(value.trim())} />
      <View style={styles.row}>
        <Button label="Search" secondary onPress={() => onSearch(value.trim())} />
        <Button label="Clear" secondary onPress={() => {
          setValue('');
          onSearch('');
        }} />
      </View>
    </View>
  );
}

export function StudentsPanel({ request, announce }: PanelProps) {
  const [query, setQuery] = useState('');
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState<number>();
  const result = useRead<Page<Student>>(request, `students/?q=${encodeURIComponent(query)}&page=${page}`);
  const data = result.data;
  return (
    <View style={styles.stack}>
      <Text accessibilityRole="header" style={styles.sectionTitle}>Students</Text>
      <SearchForm label="Find a student" placeholder="Name, email or UCID" onSearch={(value) => {
        setQuery(value);
        setPage(1);
        setSelected(undefined);
      }} />
      {result.loading && <Loading />}
      {!!result.error && <Notice error text={result.error} />}
      {result.error && <Button label="Retry" secondary onPress={result.reload} />}
      {data?.items.length === 0 && <Notice text="No students match your search." />}
      {data?.items.map((student) => (
        <Card key={student.user_id} title={`${student.fname} ${student.lname}`}
          meta={`${student.suspended ? 'Suspended' : 'No active suspension'} · ${student.is_verified ? 'Email verified' : 'Email unverified'}`}>
          <Text style={styles.body}>{student.email}</Text>
          <Text style={styles.meta}>UCID {student.ucid}</Text>
          <Button label={selected === student.user_id ? 'Close suspensions' : 'Manage suspensions'} secondary
            onPress={() => setSelected(selected === student.user_id ? undefined : student.user_id)} />
          {selected === student.user_id && (
            <SuspensionHistory request={request} student={student} announce={(message) => {
              announce(message);
              result.reload();
            }} />
          )}
        </Card>
      ))}
      {data && <PageControls data={data} setPage={setPage} />}
    </View>
  );
}

const durations = [
  { value: '7', label: '7 days' },
  { value: '14', label: '14 days' },
  { value: '30', label: '30 days' },
  { value: 'indefinite', label: 'Indefinite' },
  { value: 'custom', label: 'Custom end date' },
];

function SuspensionHistory({ request, student, announce }: PanelProps & { student: Student }) {
  const path = `students/${student.user_id}/suspensions/`;
  const history = useRead<{ items: Suspension[] }>(request, path);
  const [reason, setReason] = useState('');
  const [start, setStart] = useState('');
  const [end, setEnd] = useState('');
  const [duration, setDuration] = useState('7');
  const [lift, setLift] = useState<number>();
  const { error, pending, submit } = useWrite();

  return (
    <View style={styles.stack}>
      <Text style={styles.label}>Suspension history</Text>
      {history.loading && <Loading />}
      {history.error && <Notice error text={history.error} />}
      {history.error && <Button label="Retry" secondary onPress={history.reload} />}
      {history.data?.items.length === 0 && <Notice text="No prior suspensions." />}
      {history.data?.items.map((item) => (
        <View key={item.suspension_id} style={styles.stack}>
          <Text style={styles.body}>{item.reason}</Text>
          <Text style={styles.meta}>
            {item.status} · {item.start_date} to {item.end_date ?? 'indefinite'} · {item.issued_by}
          </Text>
          {item.status === 'active' && (lift === item.suspension_id ? (
            <View style={styles.row}>
              <Button label="Confirm lift" disabled={pending} onPress={() => void submit(async () => {
                await request(`${path}${item.suspension_id}/lift/`, { body: {} });
                announce('Suspension lifted. The history has been preserved.');
              })} />
              <Button label="Cancel" secondary disabled={pending} onPress={() => setLift(undefined)} />
            </View>
          ) : (
            <Button label="Lift suspension" secondary disabled={pending} onPress={() => setLift(item.suspension_id)} />
          ))}
        </View>
      ))}
      <Text style={styles.label}>Issue a suspension</Text>
      <Choices items={durations} value={duration} onChange={setDuration} disabled={pending} />
      <Field label="Start date (optional)" placeholder="Today or YYYY-MM-DD" value={start}
        onChangeText={setStart} maxLength={10} editable={!pending} />
      {duration === 'custom' && <Field label="End date" placeholder="YYYY-MM-DD" value={end}
        onChangeText={setEnd} maxLength={10} editable={!pending} />}
      <Choices items={['Repeated rule violations', 'Inappropriate profile content', 'Misleading listings']
        .map((value) => ({ value, label: value }))} value={reason} onChange={setReason} disabled={pending} />
      <Field label="Suspension reason" value={reason} onChangeText={setReason} multiline
        maxLength={1000} editable={!pending} />
      {!!error && <Notice error text={error} />}
      <Button label={pending ? 'Saving…' : 'Issue suspension'}
        disabled={pending || !reason.trim() || (duration === 'custom' && !end.trim())}
        onPress={() => void submit(async () => {
          const dates = duration === 'custom'
            ? { end_date: end.trim() }
            : { duration_days: duration === 'indefinite' ? null : Number(duration) };
          await request(path, { body: { reason: reason.trim(), start_date: start.trim() || null, ...dates } });
          announce('Suspension recorded.');
        })} />
    </View>
  );
}

export function ListingsPanel({ request, announce }: PanelProps) {
  const [status, setStatus] = useState('active');
  const [query, setQuery] = useState('');
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState<number>();
  const result = useRead<Page<Listing>>(request,
    `listings/?status=${status}&q=${encodeURIComponent(query)}&page=${page}`);
  const data = result.data;
  return (
    <View style={styles.stack}>
      <Text accessibilityRole="header" style={styles.sectionTitle}>Listings</Text>
      <SearchForm label="Find a listing" placeholder="Title, category, seller or listing ID" onSearch={(value) => {
        setQuery(value);
        setPage(1);
        setSelected(undefined);
      }} />
      <Choices items={listingStatuses} value={status} onChange={(value) => {
        setStatus(value);
        setPage(1);
        setSelected(undefined);
      }} />
      {result.loading && <Loading />}
      {!!result.error && <Notice error text={result.error} />}
      {result.error && <Button label="Retry" secondary onPress={result.reload} />}
      {data?.items.length === 0 && <Notice text="No listings match your search." />}
      {data?.items.map((listing) => (
        <Card key={listing.listing_id} title={listing.title}
          meta={`#${listing.listing_id} · ${listing.status} · $${listing.price} · ${listing.category}`}>
          <Text style={styles.meta}>Seller · {listing.seller_name} · {listing.condition}</Text>
          <Text style={styles.body}>{listing.description}</Text>
          {listing.preferred_location && <Text style={styles.meta}>Pickup · {listing.preferred_location}</Text>}
          {listing.takedown_reason && <Text style={styles.meta}>Takedown reason · {listing.takedown_reason}</Text>}
          {listing.status === 'active' && (selected === listing.listing_id ? (
            <ActionForm label="Takedown reason" button="Confirm takedown"
              presets={['Misleading description', 'Prohibited item', 'Duplicate listing']}
              onCancel={() => setSelected(undefined)}
              onSubmit={async (reason) => {
                await request(`listings/${listing.listing_id}/take-down/`, { body: { reason } });
                setSelected(undefined);
                announce(`Listing #${listing.listing_id} taken down.`);
                result.reload();
              }} />
          ) : (
            <Button label="Take down listing" secondary onPress={() => setSelected(listing.listing_id)} />
          ))}
        </Card>
      ))}
      {data && <PageControls data={data} setPage={setPage} />}
    </View>
  );
}
