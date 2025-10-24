import {useMutation, useQuery, useQueryClient} from "@tanstack/react-query";
import {useEffect, useState} from "react";
import {
    Alert,
    Box,
    Button,
    CircularProgress,
    FormControl,
    Pagination,
    Paper,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    TextField,
    Typography,
    IconButton
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";

function DismissibleAlert({ message, removeErrorA }) {
    const [open, setOpen] = useState(true)

    const handleClose = () => {
        setOpen(false)
        removeErrorA()
    }

    if (!open) return null

    return (
        <Alert
            severity="error"
            action={
                <IconButton
                    aria-label="close"
                    color="inherit"
                    size="small"
                    onClick={() => handleClose()}
                >
                    <CloseIcon fontSize="inherit" />
                </IconButton>
            }
        >
            {message}
        </Alert>
    )
}

export default function Users() {
    const fetchUsers = async () => {
        const res = await fetch('https://jsonplaceholder.typicode.com/users')
        return res.json()
    }

    const addUser = async (newUser) => {
        const res = await fetch('https://jsonplaceholder.typicode.com/users', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(newUser),
        })
        return res.json()
    }

    const deleteUser = async (id) => {
        const res = await fetch(`https://jsonplaceholder.typicode.com/users/${id}`, {
            method: 'DELETE',
            headers: { 'Content-Type': 'application/json' },
        })
        return res.json()
    }

    const queryClient = useQueryClient()
    const { data, isLoading, error } = useQuery({
        queryKey: ['users'],
        queryFn: fetchUsers
    })

    const [lenData, setLenData] = useState(null)

    useEffect(() => {
        setError(error||'')
        setLoading(isLoading)
    }, [error, isLoading])

    useEffect(() => {
        if (data && lenData === null) {
            setLenData(data.length)
        }
    },[lenData, data])

    const [userCreated, setUserCreated] = useState(false)

    const addUserMutation = useMutation({
        mutationFn: addUser,
        onSuccess: (newUser) => {
            queryClient.setQueryData(['users'], (oldData) => [...oldData, { ...newUser, id: lenData }])
            handleAfterAddUser()
        }
    })

    useEffect(() => {
        if (userCreated === true) {
            console.log("called")
            setUserCreated(false)
        }
    },[userCreated])

    const deleteUserMutation = useMutation({
        mutationFn: deleteUser,
        onSuccess: (_, variables) => {
            queryClient.setQueryData(['users'], (oldData) => {
                return oldData.filter((user) => user.id !== variables.id)
            })
        }
    })

    const [name, setName] = useState('')
    const [email, setEmail] = useState('')
    const [company, setCompany] = useState('')
    const [id, setId] = useState('')
    const [search, setSearch] = useState('')
    const [currentPage, setCurrentPage] = useState(1)
    const [itemsPerPage, setItemsPerPage] = useState('5')
    const [errorA, setError] = useState('')
    const [loading, setLoading] = useState(false)
    const [searchId, setSearchId] = useState('')

    const handleAddUser = (e) => {
        e.preventDefault()
        addUserMutation.mutate({
            name,
            email,
            company: {name: company}
        })
        setLenData(lenData+1)
        setName('')
        setEmail('')
        setCompany('')
    }

    const handleDeleteUser = (e) => {
        e.preventDefault()
        const foundUser = paginatedUsers.find((user) => user.id === Number(id))
        const userExists = data.find((user) => user.id === Number(id))
        console.log(foundUser)
        if (!foundUser && !userExists) {
            setError(`User with id ${Number(id)} not found`)
            return
        }
        if (!foundUser && userExists) {
            setError(`Please verify user with id ${Number(id)} before delete it`)
            return
        }
        deleteUserMutation.mutate({
            id: Number(id),
        })
        setId('')
    }

    const filteredUsers = data?.filter((user) => {
        if (search !== '') {
            return user.name.toLowerCase().includes(search.toLowerCase())
        } else if (searchId !== '') {
            return user.id === Number(searchId)
        } else {
            return []
        }
    }) || []

    const perPage = Number(itemsPerPage) || 0
    const startIndex = (currentPage - 1) * perPage
    const endIndex = startIndex + perPage
    const paginatedUsers = filteredUsers?.slice(startIndex, endIndex) || []
    const handlePageChange = (event, value) => {
        setCurrentPage(value)
    }

    const handleShowAll = (e) => {
        e.preventDefault()
        setItemsPerPage(String(data.length))
        setCurrentPage(1)
    }

    const removeErrorA = () => {
        setError('')
    }

    const handleSearchName = (e) => {
        const value = e.target.value.toLowerCase()
        const found = data?.filter((user) => user.name.toLowerCase().includes(value)) || []

        setSearchId('')
        setSearch(e.target.value)
        setCurrentPage(1)
        setItemsPerPage(String(found.length))
        if (value === '') {
            setItemsPerPage('5')

        }  else {
            setItemsPerPage(String(found.length))
        }
    }

    const handleSearchId = (e) => {
        const value = Number(e.target.value.toLowerCase())
        const found = data?.filter((user) => user.id === value) || []

        setSearch('')
        setSearchId(String(e.target.value))
        setCurrentPage(1)
        if (value === 0) {
            setItemsPerPage('5')
        }  else {
            setItemsPerPage(String(found.length))
        }
    }

    const handleSetItemPerPage = (e) => {
        const value = Number(e.target.value)
        if (value === 0) {
            setItemsPerPage('')
        } else {
            setItemsPerPage(String(value))
        }
    }

    const handleAfterAddUser = () => {
        setSearchId(lenData)
        setUserCreated(true)
        setItemsPerPage(String(1))
    }

    return (
        <div>
            {errorA && (
                <Box sx={{ mt: 4 }}>
                    <DismissibleAlert message={errorA} removeErrorA={removeErrorA} />
                </Box>
            )}
            <Paper sx={{ p: 2 }}>
                <Typography variant="h4" gutterBottom>
                    Users
                </Typography>

                <Box component="form" onSubmit={handleAddUser} sx={{ display: 'flex', gap: 2, mb: 4, mt: 4 }}>
                    <TextField
                        label="Name"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        required
                    />
                    <TextField
                        label="Email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                    />
                    <TextField
                        label="Company"
                        value={company}
                        onChange={(e) => setCompany(e.target.value)}
                        required
                    />
                    <Button type="submit" variant="contained" color="primary" disabled={lenData === null}>
                        Add User
                    </Button>
                </Box>

                <Box component="form" onSubmit={handleDeleteUser} sx={{ mb: 4, display: 'flex' }}>
                    <TextField
                        label="ID"
                        value={id}
                        onChange={(e) => setId(Number(e.target.value))}
                        required
                        type="number"
                    />
                    <Button type="submit" variant="contained" color="primary" sx={{ ml: 2}} disabled={lenData === null}>
                        Delete User
                    </Button>
                </Box>

                <Box sx={{ mb: 4 }}>
                    <TextField
                        label="Search by Name"
                        value={search}
                        onChange={(e) => handleSearchName(e)}
                        fullWidth
                    />
                </Box>

                <Box sx={{ mb: 4 }}>
                    <TextField
                        label="Search by ID"
                        value={searchId}
                        onChange={(e) => handleSearchId(e)}
                        fullWidth
                    />
                </Box>

                <Box component="form" sx={{ display: 'flex', gap: 2, mb: 2 }} onSubmit={handleShowAll}>
                    <FormControl sx={{ minWidth: 120 }}>
                        <TextField
                            label="Items per page"
                            value={itemsPerPage}
                            onChange={(e) => handleSetItemPerPage(e)}
                            type="number"
                        />
                    </FormControl>
                    <Button variant="contained" color="primary" type="submit" disabled={lenData === null || search !== ''}>Show All</Button>
                </Box>

                {loading ? (
                    <Box sx={{ display: 'flex', justifyContent: 'center', mt: 4 }}>
                        <CircularProgress />
                    </Box>
                ) : (
                    <TableContainer component={Paper}>
                        <Table sx={{ minWidth: 650 }} aria-label="simple table">
                            <TableHead>
                                <TableRow>
                                    <TableCell>ID</TableCell>
                                    <TableCell align="left">Name</TableCell>
                                    <TableCell align="left">Email</TableCell>
                                    <TableCell align="left">Company</TableCell>
                                </TableRow>
                            </TableHead>
                            <TableBody>
                                {paginatedUsers?.map((user) => (
                                    <TableRow key={user.id}>
                                        <TableCell>{user.id}</TableCell>
                                        <TableCell>{user.name}</TableCell>
                                        <TableCell>{user.email}</TableCell>
                                        <TableCell>{user.company?.name}</TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </TableContainer>
                )}

                {filteredUsers.length > 0 && (
                    <Box sx={{ mt: 2, display: 'flex', justifyContent: 'center' }}>
                        <Pagination
                            count={Math.ceil(filteredUsers.length / itemsPerPage)}
                            page={currentPage}
                            onChange={handlePageChange}
                            variant="outlined"
                            shape="rounded"
                        />
                    </Box>
                    )}
            </Paper>
        </div>
    )
}