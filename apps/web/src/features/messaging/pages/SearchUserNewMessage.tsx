import { Link } from '@tanstack/react-router';
import { useState } from 'react';

import { Input } from '@/components/ui/input';
import { Item, ItemContent, ItemGroup, ItemTitle } from '@/components/ui/item';
import { Spinner } from '@/components/ui/spinner';
import { useGetUsersForSearch } from '@/features/messaging/hooks/useMessage';
import { useDebounce } from '@/hooks/useDebounce';
const SearchUserNewMessage = () => {
  const [search, setSearch] = useState('');
  const debouncedSearch = useDebounce(search);

  const { data: searchedUsers = [], isPending: isFetchingSearchedUsers } =
    useGetUsersForSearch(debouncedSearch);

  return (
    <div className="flex flex-col gap-4">
      <Input
        value={search}
        placeholder="Search"
        onChange={(e) => setSearch(e.target.value)}
      />

      {searchedUsers.length > 0 ? (
        <ItemGroup>
          {isFetchingSearchedUsers ? (
            <Spinner />
          ) : (
            searchedUsers.map((user) => (
              <Link key={user.userId} to="/dashboard">
                <Item variant={'outline'}>
                  <ItemContent>
                    <ItemTitle>
                      {user.firstName} {user.lastName}
                    </ItemTitle>
                  </ItemContent>
                </Item>
              </Link>
            ))
          )}
        </ItemGroup>
      ) : (
        <span className="px-3">No users found</span>
      )}
    </div>
  );
};

export default SearchUserNewMessage;
