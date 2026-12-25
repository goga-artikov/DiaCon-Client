export interface TotalCounter {
	total: number;
}

export interface List<Item> {
	list: Item[];
	metaCounter: TotalCounter[] | null;
}

export interface MeLiked {
	myFavorite: boolean;
}
