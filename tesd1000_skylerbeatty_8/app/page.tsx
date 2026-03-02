"use client";
import { useState, useEffect, useMemo } from "react";
import MyInput from "./MyInput.js";
import Counter from "./Counter.js";
import { fetchBio } from "./api.js";
import { initialTodos, createTodo, getVisibleTodos } from "./todos.js";
import ContactList from "./ContactList.js";
import EditContact from "./EditContact.js";

type Contact = {
	id: number;
	name: string;
	email: string;
};

const boxStyle: React.CSSProperties = {
	display: "flex",
	flexDirection: "column",
	alignItems: "flex-start",
	gap: "8px",
	padding: "16px",
	margin: "8px",
	border: "2px solid #ccc",
	borderRadius: "8px",
	width: "fit-content",
};

const pageStyle: React.CSSProperties = {
	display: "flex",
	flexDirection: "row",
	flexWrap: "wrap",
	alignItems: "flex-start",
	gap: "8px",
	padding: "16px",
};

export default function Page() {
	return (
		<div style={pageStyle}>
			<Form />
			<CounterExe />
			<Bio />
			<TodoList />
			<ContactManager />
			<TextForm />
		</div>
	);
}

function Form() {
	const [show, setShow] = useState(false);
	const [firstName, setFirstName] = useState("Taylor");
	const [lastName, setLastName] = useState("Swift");
	const [upper, setUpper] = useState(false);
	const name = firstName + " " + lastName;
	return (
		<div style={boxStyle}>
			<button onClick={() => setShow((s) => !s)}>{show ? "Hide" : "Show"} form</button>
			<hr />
			{show && (
				<>
					<label>
						Enter your first name:
						<MyInput
							value={firstName}
							onChange={(e: React.ChangeEvent<HTMLInputElement>) => setFirstName(e.target.value)}
							shouldFocus={true}
						/>
					</label>
					<label>
						Enter your last name:
						<MyInput
							value={lastName}
							onChange={(e: React.ChangeEvent<HTMLInputElement>) => setLastName(e.target.value)}
							shouldFocus={false}
						/>
					</label>
					<p>
						Hello, <b>{upper ? name.toUpperCase() : name}</b>
					</p>
				</>
			)}
		</div>
	);
}

export function CounterExe() {
	const [show, setShow] = useState(false);
	return (
		<div style={boxStyle}>
			<button onClick={() => setShow((s) => !s)}>{show ? "Hide" : "Show"} counter</button>
			<hr />
			{show && <Counter />}
		</div>
	);
}

export function Bio() {
	const [person, setPerson] = useState("Alice");
	const [bio, setBio] = useState(null);
	useEffect(() => {
		let ignore = false;
		setBio(null);
		fetchBio(person).then((result) => {
			if (!ignore) {
				setBio(result);
			}
		});
		return () => {
			ignore = true;
		};
	}, [person]);

	return (
		<div style={boxStyle}>
			<select
				value={person}
				onChange={(e) => {
					setPerson(e.target.value);
				}}
			>
				<option value="Alice">Alice</option>
				<option value="Bob">Bob</option>
				<option value="Taylor">Taylor</option>
			</select>
			<hr />
			<p>
				<i>{bio ?? "Loading..."}</i>
			</p>
		</div>
	);
}

export function TodoList() {
	const [todos, setTodos] = useState(initialTodos);
	const [showActive, setShowActive] = useState(false);
	const [text, setText] = useState("");
	const visibleTodos = useMemo(() => getVisibleTodos(todos, showActive), [todos, showActive]);

	function handleAddClick() {
		setText("");
		setTodos([...todos, createTodo(text)]);
	}

	return (
		<div style={boxStyle}>
			<label>
				<input type="checkbox" checked={showActive} onChange={(e) => setShowActive(e.target.checked)} />
				Show only active todos
			</label>
			<input value={text} onChange={(e) => setText(e.target.value)} />
			<button onClick={handleAddClick}>Add</button>
			<ul>
				{visibleTodos.map((todo: { id: number; text: string; completed: boolean }) => (
					<li key={todo.id}>{todo.completed ? <s>{todo.text}</s> : todo.text}</li>
				))}
			</ul>
		</div>
	);
}

export function ContactManager() {
	const [contacts, setContacts] = useState<Contact[]>(initialContacts);
	const [selectedId, setSelectedId] = useState(0);
	const selectedContact = contacts.find((c) => c.id === selectedId);

	function handleSave(updatedData: Contact) {
		const nextContacts = contacts.map((c) => {
			if (c.id === updatedData.id) {
				return updatedData;
			} else {
				return c;
			}
		});
		setContacts(nextContacts);
	}

	return (
		<div style={boxStyle}>
			<ul style={{ listStyle: "none", padding: 0, margin: 0, display: "flex", flexDirection: "column", gap: "8px" }}>
				{contacts.map((contact) => (
					<li
						key={contact.id}
						style={{
							border: "2px solid #ccc",
							borderRadius: "8px",
							padding: "8px 12px",
							cursor: "pointer",
							backgroundColor: contact.id === selectedId ? "#e0e0e0" : "white",
						}}
						onClick={() => setSelectedId(contact.id)}
					>
						{contact.name}
					</li>
				))}
			</ul>
			<hr />
			<EditContact savedContact={selectedContact} onSave={handleSave} />
		</div>
	);
}

const initialContacts = [
	{ id: 0, name: "Taylor", email: "taylor@mail.com" },
	{ id: 1, name: "Alice", email: "alice@mail.com" },
	{ id: 2, name: "Bob", email: "bob@mail.com" },
];

export function TextForm() {
	const [showForm, setShowForm] = useState(true);
	const [message, setMessage] = useState("");

	function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
		e.preventDefault();
		setShowForm(false);
		sendMessage(message);
	}

	if (!showForm) {
		return (
			<div style={boxStyle}>
				<h1>Thanks for using our services!</h1>
				<button
					onClick={() => {
						setMessage("");
						setShowForm(true);
					}}
				>
					Open chat
				</button>
			</div>
		);
	}

	return (
		<div style={boxStyle}>
			<form onSubmit={handleSubmit}>
				<textarea placeholder="Message" value={message} onChange={(e) => setMessage(e.target.value)} />
				<button type="submit" disabled={message === ""}>
					Send
				</button>
			</form>
		</div>
	);
}

function sendMessage(message: string) {
	console.log("Sending message: " + message);
}
