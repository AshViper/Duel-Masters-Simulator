---
tags: [codemap, generated]
generated: 2026-12-23
---
# src/core/engine/queries.ts（2323行）

> 自動生成（`npm run codemap`）。手で編集しない。行番号は生成時点のもの。ずれていたら再生成するか grep で確かめる。

ゲーム状態を読むだけの関数群（状態を変更しない）。UI・AI・エンジンで共用する。

## トップレベル

- L35 **export** fn `sealForQueries`
- L39 fn `cached`
- L50 fn `civStatics`
- L61 **export** fn `def`
- L121 fn `ownHas`
- L130 fn `turnGrants`
- L140 fn `baseDef`
- L167 fn `creatureIfMet`
- L179 fn `asTamaseed`
- L187 fn `withGodLinks`
- L208 **export** fn `godLinkKinds`
- L215 **export** fn `psychicBackDef`
- L226 fn `asSoul`
- L234 fn `withSouls`
- L254 fn `withSurvivors`
- L270 **export** fn `forbiddenDef`
- L294 **export** fn `isIgnored`
- L304 **export** fn `battleCards`
- L310 **export** fn `battleAndFields`
- L315 **export** fn `castleShields`
- L322 **export** fn `isFortified`
- L326 **export** fn `isCastleDef`
- L331 **export** fn `canSummonFromZone`
- L341 **export** fn `canChargeCard`
- L349 **export** fn `graveManaLocked`
- L355 **export** fn `zoneSummonSource`
- L375 fn `shieldCopyDef`
- L383 fn `hyperDef`
- L400 **export** fn `hyperizeCandidates`
- L418 **export** fn `manaHasAllCivs`
- L431 fn `payCivs`
- L438 fn `hasRace`
- L442 **export** fn `matchFilter`
- L452 **export** fn `matchTwinSpellSide`
- L461 fn `matchFilterImpl`
- L659 **export** fn `canTapAbility`
- L669 **export** fn `tapAbilitySources`
- L677 **export** fn `gearsOn`
- L682 **export** fn `matchFace`
- L708 **export** interface `ActiveStatic`
- L715 **export** fn `activeStatics`
- L719 fn `activeStaticsImpl`
- L742 **export** fn `abilitiesIgnored`
- L752 fn `faceUpShieldsIgnored`
- L756 fn `turnIgnored`
- L770 fn `permanentIgnores`
- L781 **export** fn `spellEffectsIgnored`
- L788 fn `namedIgnored`
- L797 **export** fn `cardLabel`
- L814 **export** fn `shieldTriggerIgnored`
- L831 **export** fn `shieldTriggerLocked`
- L839 fn `ownerMatches`
- L843 fn `appliesToCreature`
- L853 fn `mergeKeywords`
- L873 **export** fn `keywords`
- L877 fn `keywordsImpl`
- L905 **export** fn `withoutAttackLocks`
- L911 **export** fn `ignoresAttackLocks`
- L915 **export** fn `power`
- L921 fn `staticPower`
- L931 fn `powerImpl`
- L958 **export** fn `foeCutCandidates`
- L962 **export** fn `breakerCount`
- L982 fn `justDiving`
- L989 **export** fn `isUntargetable`
- L1005 **export** fn `cannotBeAttacked`
- L1011 **export** fn `oncePerTurnCostMods`
- L1032 **export** fn `effectiveCost`
- L1040 fn `effectiveCostImpl`
- L1140 fn `civFloor`
- L1145 **export** fn `evolveCount`
- L1150 fn `bestEvolveTotal`
- L1157 **export** fn `tapDiscount`
- L1163 **export** fn `usesHyperEnergy`
- L1175 **export** fn `sasageruCandidates`
- L1187 **export** fn `minimalSacrifice`
- L1202 **export** fn `playLimitReached`
- L1217 **export** fn `isAura`
- L1222 **export** fn `gearEvolutionBases`
- L1226 **export** fn `isCrossGear`
- L1231 **export** fn `isGrCard`
- L1236 **export** fn `canCross`
- L1246 **export** fn `openDeckTop`
- L1251 **export** fn `cannotLeaveNow`
- L1262 **export** fn `cuteness`
- L1268 **export** fn `cannotLose`
- L1278 **export** fn `handProtected`
- L1283 **export** fn `forcedAttackers`
- L1289 **export** const `sharesGraveSpellCiv`
- L1297 **export** fn `entryBlocked`
- L1317 **export** fn `useBlocked`
- L1337 **export** fn `freeCross`
- L1342 **export** fn `crossCost`
- L1355 **export** fn `crossPayment`
- L1365 **export** fn `playRestriction`
- L1415 **export** fn `isSummoningSick`
- L1424 **export** fn `canAttackWith`
- L1428 fn `canAttackWithImpl`
- L1451 **export** fn `attackTargets`
- L1460 fn `attackTargetsImpl`
- L1523 **export** fn `blockersFor`
- L1556 fn `wantsPermanent`
- L1560 **export** fn `targetCandidates`
- L1592 **export** fn `faceUpShieldCards`
- L1596 **export** fn `countQuantity`
- L1638 **export** fn `evalCondition`
- L1912 fn `simpleSpec`
- L1917 **export** fn `multiEvolveSpec`
- L1922 **export** fn `evolveSourceCandidates`
- L1940 fn `slotsMatch`
- L1946 **export** fn `validEvolveSources`
- L1958 **export** fn `defaultEvolveSources`
- L1986 **export** fn `evolutionBases`
- L2008 fn `matchesEvolvesFrom`
- L2017 **export** fn `canBeEvolutionSource`
- L2031 **export** fn `choosePayment`
- L2039 **export** fn `untappedPaySources`
- L2047 **export** fn `manaNumber`
- L2053 **export** fn `payMana`
- L2109 fn `assignCivs`
- L2127 **export** fn `altCost`
- L2138 fn `altCostBase`
- L2165 **export** fn `altPayment`
- L2172 fn `spellUnpayable`
- L2176 **export** fn `altPlaysOf`
- L2193 **export** fn `altUsable`
- L2209 **export** fn `canPlayAlt`
- L2217 **export** fn `fushigiCandidates`
- L2221 **export** fn `canPlay`
- L2225 fn `canPlayImpl`
- L2246 **export** fn `untappedManaCount`
- L2251 **export** fn `resolvingSpells`
- L2258 **export** fn `handCards`
- L2265 **export** fn `zoneList`
- L2269 **export** fn `isIdle`
- L2273 **export** fn `instancesIn`
- L2278 **export** fn `swapOf`
- L2287 **export** fn `attackSwapCandidates`
- L2319 **export** fn `sClassCards`

## switch の case（`ラベル:行`）

### evalCondition
not:1640 · and:1642 · or:1644 · compare:1646 · enteredRaceThisTurn:1653 · attackedThisTurn:1655 · linkedWith:1657 · extraTurnNow:1663 · selfIsEvolution:1665 · summonedThisTurn:1671 · otherBrokeThisTurn:1673 · castThisTurn:1675 · turnTally:1677 · chosenDistinctNames:1695 · didNot:1699 · leftBattleThisTurn:1701 · shieldLeftThisTurn:1703 · gravePutThisTurn:1705 · enteredFreeThisTurn:1707 · nthAttackThisTurn:1709 · enteredNamedThisTurn:1711 · firstAttackThisTurn:1713 · crossed:1715 · entry:1719 · castByName:1728 · godLinked:1730 · shieldForce:1732 · selfPower:1736 · paidWithRace:1741 · hadUnderCost:1743 · godLinkCount:1745 · selfMatches:1747 · attackingPlayer:1749 · shieldAddedThisTurn:1751 · discardedThisTurn:1753 · destroyedThisTurn:1755 · attackingCreature:1758 · abareAttack:1760 · firstOwnDestroyed:1764 · selfAttacking:1766 · civsInBattle:1768 · hostAlsoGear:1780 · otherEquipped:1784 · firstOfName:1786 · gearAttached:1788 · ownPowerLargest:1792 · underHas:1796 · chosenLostBattle:1798 · leftTapped:1800 · manaMoreThanFoe:1802 · soulKinds:1804 · chosenTotalCost:1806 · otherAwokeThisTurn:1808 · goingSecond:1810 · enteredLastOwnTurn:1812 · leftByFoeEffect:1814 · ownFirstTurn:1816 · sameNameCount:1818 · battleWinsThisTurn:1822 · brokeThisAttack:1824 · brokeShieldThisTurn:1826 · selfTapped:1828 · wonBattleThisTurn:1831 · selfEnteredThisTurn:1833 · attackedWithPower:1835 · subjectEnteredFree:1839 · enteredThisTurn:1844 · hasAura:1848 · olCrossed:1852 · underCount:1856 · opponentTurn:1858 · inExtraTurn:1860 · selfUnattackedThisTurn:1862 · firstAttackOnMe:1864 · shieldsBrokenThisTurn:1866 · playedFreeThisTurn:1868 · enteredByRevolution:1872 · usedThisTurn:1874 · chosenMatches:1876 · selfEnteredByAlt:1881 · selfHyper:1884 · selfHasWeapon:1886 · selfFirstTap:1888 · selfAttackCount:1889 · selfSealed:1894 · manaPutThisTurn:1896 · selfUntappedAtStart:1898 · firstTapThisTurn:1900

